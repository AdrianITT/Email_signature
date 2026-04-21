import type { SignatureTemplateProps } from "../types/signature";
import { renderTemplateHtml } from "./templateHtml";

interface CustomHtmlTemplateProps extends SignatureTemplateProps {
  htmlTemplate: string;
}

export function CustomHtmlTemplate({
  data,
  htmlTemplate,
}: CustomHtmlTemplateProps) {
  const renderedHtml = renderTemplateHtml(htmlTemplate, data);

  if (!htmlTemplate.trim()) {
    return (
      <div className="template-html-preview template-html-preview--empty">
        La plantilla personalizada aun no tiene contenido HTML.
      </div>
    );
  }

  return (
    <div
      className="template-html-preview"
      dangerouslySetInnerHTML={{ __html: renderedHtml }}
    />
  );
}
