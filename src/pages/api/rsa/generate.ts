import type { NextApiRequest, NextApiResponse } from "next";
import { generateKeyPairSync } from "node:crypto";

type RsaFormat = "pkcs1" | "pkcs5" | "pkcs8";
type CipherAlgorithm =
  | "AES-128-CBC"
  | "AES-192-CBC"
  | "AES-256-CBC"
  | "DES-CBC"
  | "DES-EDE3-CBC";

type GenerateRequestBody = {
  bits?: number;
  format?: RsaFormat;
  cipher?: CipherAlgorithm;
  passphrase?: string;
};

const ALLOWED_BITS = new Set([1024, 2048, 3072, 4096]);
const ALLOWED_FORMATS = new Set<RsaFormat>(["pkcs1", "pkcs5", "pkcs8"]);
const ALLOWED_CIPHERS = new Set<CipherAlgorithm>([
  "AES-128-CBC",
  "AES-192-CBC",
  "AES-256-CBC",
  "DES-CBC",
  "DES-EDE3-CBC",
]);

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  try {
    const {
      bits = 2048,
      format = "pkcs8",
      cipher = "AES-256-CBC",
      passphrase = "",
    } = (req.body ?? {}) as GenerateRequestBody;

    if (!ALLOWED_BITS.has(bits)) {
      return res.status(400).json({ error: "Invalid RSA bits." });
    }

    if (!ALLOWED_FORMATS.has(format)) {
      return res.status(400).json({ error: "Invalid RSA format." });
    }

    if (!ALLOWED_CIPHERS.has(cipher)) {
      return res.status(400).json({ error: "Invalid cipher algorithm." });
    }

    if (format === "pkcs5" && !passphrase.trim()) {
      return res
        .status(400)
        .json({ error: "Passphrase is required for PKCS#5." });
    }

    const normalizedPrivateType = format === "pkcs1" ? "pkcs1" : "pkcs8";
    const normalizedPublicType = format === "pkcs1" ? "pkcs1" : "spki";
    const shouldEncrypt = Boolean(passphrase.trim());

    const { privateKey, publicKey } = generateKeyPairSync("rsa", {
      modulusLength: bits,
      publicKeyEncoding: {
        type: normalizedPublicType,
        format: "pem",
      },
      privateKeyEncoding: {
        type: normalizedPrivateType,
        format: "pem",
        ...(shouldEncrypt
          ? {
              cipher,
              passphrase,
            }
          : {}),
      },
    });

    return res.status(200).json({
      privateKey,
      publicKey,
    });
  } catch {
    return res.status(500).json({
      error: "Could not generate RSA keys right now.",
    });
  }
}
