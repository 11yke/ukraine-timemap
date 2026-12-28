import { useEffect, useRef } from "react";
import { marked } from "marked";

const Popup = ({
  content = [],
  styles = {},
  isOpen = true,
  onClose,
  title,
  action,
  className = "",
  children,
}) => {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (isOpen && !dialog.open) {
      dialog.showModal();
      // Start reading at the top instead of at the first link or button
      dialog.focus();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      className={`infopopup ${className}`}
      style={styles}
      tabIndex={-1}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // the dialog itself is only hit outside of its content
        if (event.target === dialogRef.current) onClose();
      }}
    >
      <div className="popup-header">
        <h2>{title}</h2>
        <button
          onClick={onClose}
          className="side-menu-burg is-active"
          aria-label="Close"
        />
      </div>
      <div className="infopopup-content">
        {content.map((t, idx) => (
          <div key={idx} dangerouslySetInnerHTML={{ __html: marked(t) }} />
        ))}
        {children}
      </div>
      {action && (
        <div className="popup-footer">
          <button className="popup-action" onClick={onClose}>
            {action}
          </button>
        </div>
      )}
    </dialog>
  );
};

export default Popup;
