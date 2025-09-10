"use client";
import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import useRequireAuth from "@/hooks/useRequireAuth";
import { getDataPayment } from "@/lib/api/walletApi";

export default function WalletScanPage() {
  useRequireAuth();
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  // scanning flag not needed for now

  useEffect(() => {
    let stream: MediaStream | null = null;
    let stop = false;
    // Minimal local typing for BarcodeDetector to avoid using `any`
    type DecodedBarcode = { rawValue?: string };
    type LocalBarcodeDetectorCtor = new (opts?: { formats?: string[] }) => {
      detect(el: HTMLCanvasElement): Promise<DecodedBarcode[]>;
    };
    const start = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError("Tu navegador no soporta acceso a cámara");
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }

        // Start live decoding if BarcodeDetector is available
        const maybeCtor = (window as unknown as { BarcodeDetector?: unknown })
          .BarcodeDetector;
        const detectorSupported = typeof maybeCtor !== "undefined";
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        if (detectorSupported && videoRef.current) {
          const BarcodeDetectorCtor = maybeCtor as LocalBarcodeDetectorCtor;
          const formats = ["qr_code"];
          const detector = new BarcodeDetectorCtor({ formats });

          const tick = async () => {
            if (stop) return;
            try {
              if (!videoRef.current || videoRef.current.readyState < 2) {
                requestAnimationFrame(tick);
                return;
              }
              canvas.width = videoRef.current.videoWidth;
              canvas.height = videoRef.current.videoHeight;
              ctx?.drawImage(videoRef.current, 0, 0);
              const result = await detector.detect(canvas);
              if (Array.isArray(result) && result.length > 0) {
                const raw = result[0].rawValue;
                if (raw) {
                  stop = true;
                  try {
                    const paymentData = await getDataPayment(raw as string);
                    if (
                      paymentData &&
                      (paymentData.wallet_id || paymentData.amount)
                    ) {
                      try {
                        sessionStorage.setItem(
                          "payphone_scanned_data",
                          JSON.stringify(paymentData)
                        );
                      } catch {}
                      window.location.href = "/wallet/payment";
                      return;
                    } else {
                      setError("Código QR no contiene datos de pago válidos");
                    }
                  } catch {
                    setError("No se pudieron obtener los datos de pago");
                  }
                }
              }
            } catch {
              // ignore and continue
            }
            requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        } else if (videoRef.current) {
          // Fallback using jsQR
          const tickJs = async () => {
            if (stop) return;
            try {
              if (!videoRef.current || videoRef.current.readyState < 2) {
                requestAnimationFrame(tickJs);
                return;
              }
              canvas.width = videoRef.current.videoWidth;
              canvas.height = videoRef.current.videoHeight;
              ctx?.drawImage(videoRef.current, 0, 0);
              const img = ctx?.getImageData(0, 0, canvas.width, canvas.height);
              if (!img) {
                requestAnimationFrame(tickJs);
                return;
              }

              const jsqr = (await import("jsqr")).default;
              const code = jsqr(img.data, img.width, img.height);
              if (code && code.data) {
                stop = true;
                try {
                  const paymentData = await getDataPayment(code.data);
                  if (
                    paymentData &&
                    (paymentData.wallet_id || paymentData.amount)
                  ) {
                    try {
                      sessionStorage.setItem(
                        "payphone_scanned_data",
                        JSON.stringify(paymentData)
                      );
                    } catch {}
                    window.location.href = "/wallet/payment";
                    return;
                  } else {
                    setError("Código QR no contiene datos de pago válidos");
                  }
                } catch {
                  setError("No se pudieron obtener los datos de pago");
                }
              }
            } catch {
              // ignore
            }
            requestAnimationFrame(tickJs);
          };
          requestAnimationFrame(tickJs);
        }
      } catch {
        setError("No se pudo acceder a la cámara");
      }
    };
    start();
    return () => {
      stop = true;
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const handleManual = async (raw: string) => {
    // raw is expected to be wallet id or encoded payload
    try {
      const paymentData = await getDataPayment(raw);
      if (paymentData && (paymentData.wallet_id || paymentData.amount)) {
        try {
          sessionStorage.setItem(
            "payphone_scanned_data",
            JSON.stringify(paymentData)
          );
        } catch {}
        router.push("/wallet/payment");
      } else {
        setError("Datos de pago inválidos");
      }
    } catch {
      setError("No se pudieron obtener los datos de pago");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-semibold mb-4">Escanear QR de pago</h1>
        {error && <div className="text-red-600 mb-3">{error}</div>}
        <div className="bg-white rounded shadow p-4">
          <div className="mb-3">
            <video
              ref={videoRef}
              className="w-full h-64 bg-black object-cover rounded"
            />
          </div>
          <div className="mb-3 text-sm text-gray-600">
            Si el escaneo falla, pega el identificador o URL del pago
            manualmente.
          </div>
          <ManualInput onSubmit={handleManual} />
        </div>
      </div>
    </div>
  );
}

function ManualInput({ onSubmit }: { onSubmit: (val: string) => void }) {
  const [val, setVal] = useState("");
  return (
    <div className="flex gap-2">
      <input
        value={val}
        onChange={(e) => setVal(e.target.value)}
        className="flex-1 border rounded px-3 py-2"
        placeholder="Pegar wallet id o código"
      />
      <button
        onClick={() => onSubmit(val)}
        className="bg-emerald-600 text-white px-4 py-2 rounded"
      >
        Buscar
      </button>
    </div>
  );
}
