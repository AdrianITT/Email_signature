interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HelpModal({ isOpen, onClose }: HelpModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="help-modal__backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-modal-title"
      onClick={onClose}
    >
      <div
        className="help-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="help-modal__header">
          <div>
            <p className="help-modal__eyebrow">Ayuda rapida</p>
            <h2 id="help-modal-title">Como usar tu firma</h2>
          </div>
          <button type="button" onClick={onClose}>
            Cerrar
          </button>
        </div>

        <div className="help-modal__content">
          <section className="help-modal__section">
            <h3>Gmail</h3>
            <p>
              Lo mas practico suele ser copiar el HTML y pegarlo en la firma de
              Gmail. Si Gmail cambia demasiado el formato, usa la imagen PNG.
            </p>
          </section>

          <section className="help-modal__section">
            <h3>Outlook</h3>
            <p>
              Outlook suele llevarse mejor con firmas mas controladas. Primero
              prueba con HTML. Si ves saltos raros o estilos distintos, usa PNG.
            </p>
          </section>

          <section className="help-modal__section">
            <h3>Cuando conviene HTML</h3>
            <p>
              Conviene cuando quieres enlaces clicables, texto seleccionable y
              una firma mas flexible para editar despues.
            </p>
          </section>

          <section className="help-modal__section">
            <h3>Cuando conviene PNG</h3>
            <p>
              Conviene cuando quieres que se vea exactamente igual y no quieres
              pelearte con cambios de formato en el correo.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
