import { useEffect, useState, useTransition } from "react";
import { useTranslation } from "next-i18next/pages";
import { parse as parseYaml, stringify as stringifyYaml } from "yaml";

import {
  type AiDeveloperToolSlug,
  getAiDeveloperDefaultInput,
  getAiDeveloperInputLabel,
  getAiDeveloperOutputLabel,
} from "@/lib/ai-developer-tools";

async function transformJsonToTypescript(value: string) {
  const { run } = await import("json_typegen_wasm");

  return run("Root", value, JSON.stringify({ output_mode: "typescript" }));
}

async function transformTypescriptToDefaultValue(value: string) {
  type TsInterfaceDeclaration = import("typescript").InterfaceDeclaration;
  type TsTypeAliasDeclaration = import("typescript").TypeAliasDeclaration;
  type TsTypeNode = import("typescript").TypeNode;
  type TsTypeLiteralNode = import("typescript").TypeLiteralNode;
  type TsPropertyName = import("typescript").PropertyName;
  const ts = await import("typescript");
  const sourceFile = ts.createSourceFile(
    "input.ts",
    value,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS
  );
  const declarations = new Map<string, TsInterfaceDeclaration | TsTypeAliasDeclaration>();
  const candidates: Array<TsInterfaceDeclaration | TsTypeAliasDeclaration> = [];

  sourceFile.forEachChild((node) => {
    if (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) {
      declarations.set(node.name.text, node);
      candidates.push(node);
    }
  });

  const rootDeclaration = candidates.at(-1);

  if (!rootDeclaration) {
    throw new Error("Invalid TypeScript");
  }

  const buildFromDeclaration = (
    declaration: TsInterfaceDeclaration | TsTypeAliasDeclaration,
    seen = new Set<string>()
  ): unknown => {
    const declarationName = declaration.name.text;

    if (seen.has(declarationName)) {
      return null;
    }

    const nextSeen = new Set(seen);
    nextSeen.add(declarationName);

    if (ts.isInterfaceDeclaration(declaration)) {
      return buildFromInterface(declaration, nextSeen);
    }

    return buildFromTypeNode(declaration.type, nextSeen);
  };

  const buildFromInterface = (
    declaration: TsInterfaceDeclaration,
    seen: Set<string>
  ) => {
    const result: Record<string, unknown> = {};

    for (const heritageClause of declaration.heritageClauses ?? []) {
      for (const inheritedType of heritageClause.types) {
        const inheritedValue = buildFromTypeNode(inheritedType, seen);

        if (
          inheritedValue &&
          typeof inheritedValue === "object" &&
          !Array.isArray(inheritedValue)
        ) {
          Object.assign(result, inheritedValue);
        }
      }
    }

    for (const member of declaration.members) {
      if (!ts.isPropertySignature(member)) {
        continue;
      }

      const key = getPropertyName(member.name);

      if (!key) {
        continue;
      }

      result[key] = buildFromTypeNode(member.type, seen);
    }

    return result;
  };

  const buildFromTypeLiteral = (node: TsTypeLiteralNode, seen: Set<string>) => {
    const result: Record<string, unknown> = {};

    for (const member of node.members) {
      if (!ts.isPropertySignature(member)) {
        continue;
      }

      const key = getPropertyName(member.name);

      if (!key) {
        continue;
      }

      result[key] = buildFromTypeNode(member.type, seen);
    }

    return result;
  };

  const buildFromTypeNode = (
    node: TsTypeNode | undefined,
    seen: Set<string>
  ): unknown => {
    if (!node) {
      return null;
    }

    if (node.kind === ts.SyntaxKind.StringKeyword) {
      return "";
    }

    if (
      node.kind === ts.SyntaxKind.NumberKeyword ||
      node.kind === ts.SyntaxKind.BigIntKeyword
    ) {
      return 0;
    }

    if (node.kind === ts.SyntaxKind.BooleanKeyword) {
      return false;
    }

    if (
      node.kind === ts.SyntaxKind.NullKeyword ||
      node.kind === ts.SyntaxKind.UndefinedKeyword ||
      node.kind === ts.SyntaxKind.VoidKeyword ||
      node.kind === ts.SyntaxKind.NeverKeyword ||
      node.kind === ts.SyntaxKind.UnknownKeyword
    ) {
      return null;
    }

    if (
      node.kind === ts.SyntaxKind.AnyKeyword ||
      node.kind === ts.SyntaxKind.ObjectKeyword
    ) {
      return {};
    }

    if (ts.isArrayTypeNode(node) || ts.isTupleTypeNode(node)) {
      return [];
    }

    if (ts.isParenthesizedTypeNode(node)) {
      return buildFromTypeNode(node.type, seen);
    }

    if (ts.isTypeLiteralNode(node)) {
      return buildFromTypeLiteral(node, seen);
    }

    if (ts.isLiteralTypeNode(node)) {
      const literal = node.literal;

      if (ts.isStringLiteral(literal)) {
        return literal.text;
      }

      if (ts.isNumericLiteral(literal)) {
        return Number(literal.text);
      }

      if (literal.kind === ts.SyntaxKind.TrueKeyword) {
        return true;
      }

      if (literal.kind === ts.SyntaxKind.FalseKeyword) {
        return false;
      }

      return null;
    }

    if (ts.isUnionTypeNode(node)) {
      const preferredNode = node.types.find(
        (typeNode) =>
          !(
            typeNode.kind === ts.SyntaxKind.UndefinedKeyword ||
            typeNode.kind === ts.SyntaxKind.NullKeyword
          )
      );

      return buildFromTypeNode(preferredNode ?? node.types[0], seen);
    }

    if (ts.isIntersectionTypeNode(node)) {
      return node.types.reduce<Record<string, unknown>>((accumulator, typeNode) => {
        const nextValue = buildFromTypeNode(typeNode, seen);

        if (
          nextValue &&
          typeof nextValue === "object" &&
          !Array.isArray(nextValue)
        ) {
          Object.assign(accumulator, nextValue);
        }

        return accumulator;
      }, {});
    }

    if (ts.isTypeOperatorNode(node)) {
      return buildFromTypeNode(node.type, seen);
    }

    if (ts.isTypeReferenceNode(node)) {
      const typeName = node.typeName.getText(sourceFile);

      if (typeName === "Array" || typeName === "ReadonlyArray") {
        return [];
      }

      if (
        typeName === "Partial" ||
        typeName === "Required" ||
        typeName === "Readonly" ||
        typeName === "Pick" ||
        typeName === "Omit"
      ) {
        return buildFromTypeNode(node.typeArguments?.[0], seen);
      }

      if (typeName === "Record") {
        return {};
      }

      const referencedDeclaration = declarations.get(typeName);

      if (referencedDeclaration) {
        return buildFromDeclaration(referencedDeclaration, seen);
      }

      return null;
    }

    return null;
  };

  const getPropertyName = (name: TsPropertyName | undefined) => {
    if (!name) {
      return null;
    }

    if (ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name)) {
      return name.text;
    }

    return null;
  };

  return JSON.stringify(buildFromDeclaration(rootDeclaration), null, 2);
}

function buildDefaultValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return [];
  }

  if (value === null) {
    return null;
  }

  switch (typeof value) {
    case "string":
      return "";
    case "number":
      return 0;
    case "boolean":
      return false;
    case "object":
      return Object.fromEntries(
        Object.entries(value).map(([key, nestedValue]) => [
          key,
          buildDefaultValue(nestedValue),
        ])
      );
    default:
      return null;
  }
}

async function transformValue(slug: AiDeveloperToolSlug, value: string) {
  switch (slug) {
    case "json-to-ts":
      return transformJsonToTypescript(value);
    case "ts-to-default-value":
      return transformTypescriptToDefaultValue(value);
    case "json-to-default-value":
      return JSON.stringify(buildDefaultValue(JSON.parse(value)), null, 2);
    case "json-to-yaml":
      return stringifyYaml(JSON.parse(value));
    case "yaml-to-json":
      return JSON.stringify(parseYaml(value), null, 2);
    case "format-json":
      return JSON.stringify(JSON.parse(value), null, 2);
    default:
      return value;
  }
}

type AiDeveloperStudioProps = {
  slug: AiDeveloperToolSlug;
};

export function AiDeveloperStudio({ slug }: AiDeveloperStudioProps) {
  const { t } = useTranslation("common");
  const [input, setInput] = useState(getAiDeveloperDefaultInput(slug));
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [copyNotice, setCopyNotice] = useState("");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const trimmedInput = input.trim();
    let isCancelled = false;

    if (!trimmedInput) {
      const resetTimer = window.setTimeout(() => {
        if (isCancelled) {
          return;
        }

        setOutput("");
        setError("");
        setCopyNotice("");
      }, 0);

      return () => {
        isCancelled = true;
        window.clearTimeout(resetTimer);
      };
    }

    const transformTimer = window.setTimeout(() => {
      startTransition(async () => {
        try {
          const nextOutput = await transformValue(slug, input);

          if (isCancelled) {
            return;
          }

          setOutput(nextOutput);
          setError("");
          setCopyNotice("");
        } catch {
          if (isCancelled) {
            return;
          }

          setOutput("");
          setError(t("aiDeveloper.invalidFormatError"));
          setCopyNotice("");
        }
      });
    }, 0);

    return () => {
      isCancelled = true;
      window.clearTimeout(transformTimer);
    };
  }, [input, slug, t]);

  const handleResetInput = () => {
    const nextInput = getAiDeveloperDefaultInput(slug);

    if (nextInput === input) {
      setOutput("");
      setError("");
      setCopyNotice("");
      return;
    }

    setInput(nextInput);
  };

  const handleCopy = async () => {
    if (!output) {
      return;
    }

    try {
      await navigator.clipboard.writeText(output);
      setCopyNotice(t("aiDeveloper.copySuccessLabel"));
      window.setTimeout(() => {
        setCopyNotice("");
      }, 1500);
    } catch {
      setCopyNotice("");
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <section className="rounded-[2rem] border border-sky-100 bg-white/90 p-5 shadow-[0_24px_80px_rgba(14,165,233,0.08)] sm:p-6">
        <div className="flex items-start justify-between gap-4 border-b border-sky-100 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase text-sky-500">
              {getAiDeveloperInputLabel(slug)}
            </p>
            <h3 className="mt-2 text-2xl font-semibold text-zinc-950">
              {t("aiDeveloper.inputTitle")}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleResetInput}
            className="cursor-pointer rounded-full border border-sky-100 bg-sky-50 px-4 py-2 text-xs font-semibold uppercase text-sky-700 transition-colors hover:bg-sky-100"
          >
            {t("aiDeveloper.resetInputLabel")}
          </button>
        </div>

        <textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          spellCheck={false}
          className="scrollbar-hidden mt-5 h-[56rem] w-full resize-none overflow-auto rounded-[1.6rem] border border-sky-100 bg-zinc-950 p-4 font-mono text-sm leading-7 text-sky-50 outline-none transition-colors focus:border-sky-300"
        />
      </section>

      <section className="relative rounded-[2rem] border border-sky-100 bg-white/90 p-5 shadow-[0_24px_80px_rgba(14,165,233,0.08)] sm:p-6">
        {copyNotice ? (
          <div className="pointer-events-none absolute right-5 top-5 z-10 rounded-full bg-emerald-500 px-3 py-1 text-xs font-semibold text-white shadow-[0_12px_30px_rgba(16,185,129,0.28)]">
            {copyNotice}
          </div>
        ) : null}
        <div className="flex items-start justify-between gap-4 border-b border-sky-100 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase text-sky-500">
              {getAiDeveloperOutputLabel(slug)}
            </p>
            <h3 className="mt-2 text-2xl font-semibold text-zinc-950">
              {t("aiDeveloper.outputTitle")}
            </h3>
          </div>
          {output ? (
            <div className="relative group">
              <button
                type="button"
                onClick={handleCopy}
                aria-label={t("aiDeveloper.copyIconLabel")}
                className="inline-flex cursor-pointer items-center justify-center rounded-full border border-sky-100 bg-sky-50 p-3 text-sky-700 transition-colors hover:bg-sky-100"
              >
                <span aria-hidden="true" className="text-base leading-none">
                  ⧉
                </span>
              </button>
              <span className="pointer-events-none absolute right-0 top-full z-10 mt-2 whitespace-nowrap rounded-full bg-zinc-950 px-3 py-1 text-xs font-medium text-white opacity-0 shadow-[0_12px_30px_rgba(15,23,42,0.2)] transition-opacity duration-150 group-hover:opacity-100">
                {t("aiDeveloper.copyIconLabel")}
              </span>
            </div>
          ) : null}
        </div>

        <div className="scrollbar-hidden mt-5 h-[56rem] overflow-auto rounded-[1.6rem] border border-sky-100 bg-zinc-950 p-4 font-mono text-sm leading-7 text-emerald-100">
          {isPending ? (
            <p className="text-zinc-400">{t("aiDeveloper.transformLoadingLabel")}</p>
          ) : output ? (
            <pre className="whitespace-pre-wrap break-words">{output}</pre>
          ) : error ? (
            <p className="text-rose-300">{error}</p>
          ) : (
            <p className="text-zinc-400">{t("aiDeveloper.outputPlaceholder")}</p>
          )}
        </div>
      </section>
    </div>
  );
}
