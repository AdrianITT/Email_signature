import { Component, type ErrorInfo, type ReactNode } from "react";

interface TemplateRenderGuardProps {
  title: string;
  message: string;
  resetKey: string;
  children: ReactNode;
}

interface TemplateRenderGuardState {
  hasError: boolean;
  details: string | null;
}

export class TemplateRenderGuard extends Component<
  TemplateRenderGuardProps,
  TemplateRenderGuardState
> {
  state: TemplateRenderGuardState = {
    hasError: false,
    details: null,
  };

  static getDerivedStateFromError(error: Error): TemplateRenderGuardState {
    return {
      hasError: true,
      details: error.message || "Error desconocido al renderizar la plantilla.",
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Template render guard caught an error:", error, errorInfo);
  }

  componentDidUpdate(prevProps: TemplateRenderGuardProps) {
    if (
      this.state.hasError &&
      prevProps.resetKey !== this.props.resetKey
    ) {
      this.setState({
        hasError: false,
        details: null,
      });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="template-render-guard">
          <strong>{this.props.title}</strong>
          <p>{this.props.message}</p>
          {this.state.details ? (
            <small>Detalle tecnico: {this.state.details}</small>
          ) : null}
        </div>
      );
    }

    return this.props.children;
  }
}
