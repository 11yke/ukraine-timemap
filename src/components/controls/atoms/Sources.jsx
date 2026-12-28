import { useRef, useState } from "react";
import Media from "./Media";
import copy from "../../../common/data/copy.json";

const SHOWN = 3;

/**
 * The posts, photos and videos behind an incident: the first few edge to edge
 * below each other, all of them in a larger grid on request.
 */
const Sources = ({ media, title, theme, language }) => {
  const dialogRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);
  const { show_all: showAll, close } = copy[language].cardstack;

  const renderMedia = (item, idx) => (
    <Media
      key={`${theme}-${idx}`}
      {...item}
      theme={theme}
      language={language}
      isRevealed={isRevealed}
      onReveal={() => setIsRevealed(true)}
    />
  );

  function open() {
    setIsOpen(true);
    dialogRef.current.showModal();
  }

  return (
    <div className="card-sources">
      {media.slice(0, SHOWN).map(renderMedia)}
      {media.length > SHOWN && (
        <button className="card-more" onClick={open}>
          {showAll.replace("%n", media.length)}
        </button>
      )}
      <dialog
        ref={dialogRef}
        className="sources-dialog"
        aria-label={title}
        onClose={() => setIsOpen(false)}
        onClick={(event) => {
          // the dialog itself is only hit outside of its content
          if (event.target === dialogRef.current) dialogRef.current.close();
        }}
      >
        {isOpen && (
          <div className="sources-dialog-content">
            <div className="sources-dialog-header">
              <h3 className="card-title">{title}</h3>
              <button
                className="side-menu-burg is-active"
                aria-label={close}
                onClick={() => dialogRef.current.close()}
              />
            </div>
            <div className="sources-grid">{media.map(renderMedia)}</div>
          </div>
        )}
      </dialog>
    </div>
  );
};

export default Sources;
