import { createMemo, Errored, Show } from "solid-js";
import { registerChatToolWidgetsEnglish } from "../../../i18n/locales/en-chat-tool-widgets.ts";
import type { EmbedSandboxMode } from "../../../lib/chat/canvas-embed-policy.ts";
import { formatUiError } from "../../../lib/format-error.ts";
import { registerEnglishCatalog, t } from "../../../lib/reactive/i18n.ts";
import { HtmlPreview, HtmlPreviewLoading } from "./chat-html-preview-view.tsx";

registerEnglishCatalog(registerChatToolWidgetsEnglish);

export function LoaderCanvasFrame(props: {
  src: string;
  title: string;
  sandbox: string;
  height?: number;
}) {
  const mode = (): EmbedSandboxMode =>
    props.sandbox.split(/\s+/u).includes("allow-scripts") ? "scripts" : "strict";
  return (
    <div
      class="chat-tool-card__loader-frame"
      style={{
        display: "flex",
        "flex-direction": "column",
        width: "100%",
        height: props.height ? `${props.height}px` : undefined,
        "min-height": `${props.height ?? 420}px`,
      }}
    >
      <Show when={props.src} keyed>
        {(src) => {
          const html = createMemo<string | undefined>(
            async () => {
              const response = await fetch(src, { credentials: "same-origin" });
              const type = response.headers.get("content-type") ?? "";
              if (!response.ok || !/^text\/html\b/iu.test(type)) {
                throw new Error(t("chat.toolCards.canvasUnavailable"));
              }
              return await response.text();
            },
            { loadingValue: undefined },
          );
          return (
            <Errored
              fallback={(error) => (
                <div class="chat-html-preview__error" role="alert">
                  {formatUiError(error())}
                </div>
              )}
            >
              <Show when={html()} keyed fallback={<HtmlPreviewLoading />}>
                {(content) => (
                  <HtmlPreview
                    content={content}
                    sourceIdentity={src}
                    title={props.title}
                    embedSandboxMode={mode()}
                    assetBaseUrl={src}
                    fill
                  />
                )}
              </Show>
            </Errored>
          );
        }}
      </Show>
    </div>
  );
}
