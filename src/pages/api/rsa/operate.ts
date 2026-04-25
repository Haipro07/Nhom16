import type { NextApiRequest, NextApiResponse } from "next";
import {
  constants,
  privateDecrypt,
  publicEncrypt,
  sign,
  verify,
} from "node:crypto";

type RsaOperation = "sign" | "verify" | "encrypt" | "decrypt";
type DataEncoding = "utf8" | "hex" | "base64";
type SignatureAlgorithm =
  | "md5"
  | "sha1"
  | "sha224"
  | "sha256"
  | "sha384"
  | "sha512"
  | "ripemd160";
type EncryptionAlgorithm =
  | "pkcs1"
  | "oaep-sha1"
  | "oaep-sha224"
  | "oaep-sha256"
  | "oaep-sha384"
  | "oaep-sha512";

type OperationBody = {
  operation?: RsaOperation;
  input?: string;
  inputEncoding?: DataEncoding;
  outputEncoding?: DataEncoding;
  key?: string;
  signature?: string;
  signatureEncoding?: "hex" | "base64";
  signatureAlgorithm?: SignatureAlgorithm;
  encryptionAlgorithm?: EncryptionAlgorithm;
  passphrase?: string;
};

const DATA_ENCODINGS = new Set<DataEncoding>(["utf8", "hex", "base64"]);
const SIGNATURE_ENCODINGS = new Set<"hex" | "base64">(["hex", "base64"]);
const SIGNATURE_ALGORITHMS = new Set<SignatureAlgorithm>([
  "md5",
  "sha1",
  "sha224",
  "sha256",
  "sha384",
  "sha512",
  "ripemd160",
]);
const ENCRYPTION_ALGORITHMS = new Set<EncryptionAlgorithm>([
  "pkcs1",
  "oaep-sha1",
  "oaep-sha224",
  "oaep-sha256",
  "oaep-sha384",
  "oaep-sha512",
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
      operation,
      input = "",
      inputEncoding = "utf8",
      outputEncoding = "base64",
      key = "",
      signature = "",
      signatureEncoding = "base64",
      signatureAlgorithm = "sha256",
      encryptionAlgorithm = "oaep-sha256",
      passphrase = "",
    } = (req.body ?? {}) as OperationBody;

    if (!operation) {
      return res.status(400).json({ error: "Operation is required." });
    }

    if (!key.trim()) {
      return res.status(400).json({ error: "RSA key is required." });
    }

    if (!DATA_ENCODINGS.has(inputEncoding) || !DATA_ENCODINGS.has(outputEncoding)) {
      return res.status(400).json({ error: "Invalid encoding." });
    }

    if (!SIGNATURE_ENCODINGS.has(signatureEncoding)) {
      return res.status(400).json({ error: "Invalid signature encoding." });
    }

    if (!SIGNATURE_ALGORITHMS.has(signatureAlgorithm)) {
      return res.status(400).json({ error: "Invalid signature algorithm." });
    }

    if (!ENCRYPTION_ALGORITHMS.has(encryptionAlgorithm)) {
      return res.status(400).json({ error: "Invalid encryption algorithm." });
    }

    const inputBuffer = decodeValue(input, inputEncoding);

    switch (operation) {
      case "sign": {
        if (outputEncoding === "utf8") {
          return res
            .status(400)
            .json({ error: "RSA sign output only supports hex or base64." });
        }

        const output = sign(signatureAlgorithm, inputBuffer, {
          key,
          passphrase: passphrase || undefined,
        }).toString(outputEncoding);

        return res.status(200).json({ output });
      }
      case "verify": {
        if (!signature.trim()) {
          return res.status(400).json({ error: "Signature is required." });
        }

        const valid = verify(
          signatureAlgorithm,
          inputBuffer,
          key,
          decodeValue(signature, signatureEncoding)
        );

        return res.status(200).json({ valid });
      }
      case "encrypt": {
        if (outputEncoding === "utf8") {
          return res
            .status(400)
            .json({ error: "RSA encryption output only supports hex or base64." });
        }

        const output = publicEncrypt(
          getEncryptionOptions(key, encryptionAlgorithm),
          inputBuffer
        ).toString(outputEncoding);

        return res.status(200).json({ output });
      }
      case "decrypt": {
        const output = privateDecrypt(
          {
            ...getEncryptionOptions(key, encryptionAlgorithm),
            passphrase: passphrase || undefined,
          },
          inputBuffer
        );

        return res.status(200).json({
          output: encodeValue(output, outputEncoding),
        });
      }
      default:
        return res.status(400).json({ error: "Unsupported operation." });
    }
  } catch (error) {
    console.error("RSA operation failed:", error); // Log the actual error for debugging
    return res.status(500).json({
      error: "Could not complete the RSA operation right now.",
    });
  }
}

function decodeValue(value: string, encoding: DataEncoding | "hex" | "base64") {
  return Buffer.from(value, encoding);
}

function encodeValue(buffer: Buffer, encoding: DataEncoding) {
  return buffer.toString(encoding);
}

function getEncryptionOptions(key: string, algorithm: EncryptionAlgorithm) {
  if (algorithm === "pkcs1") {
    return {
      key,
      padding: constants.RSA_PKCS1_PADDING,
    };
  }

  const oaepHash = algorithm.replace("oaep-", "");

  return {
    key,
    padding: constants.RSA_PKCS1_OAEP_PADDING,
    oaepHash,
  };
}
