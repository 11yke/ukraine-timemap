import { useState } from "react";
import CardText from "./atoms/Text";
import CardTime from "./atoms/Time";
import CardButton from "./atoms/Button";
import CardCaret from "./atoms/Caret";
import CardCustom from "./atoms/CustomField";
import CardMedia from "./atoms/Media";
import Sources from "./atoms/Sources";

import { makeNiceDate, isEmptyString } from "../../common/utilities";
import copy from "../../common/data/copy.json";
import hash from "object-hash";

export const generateCardLayout = {
  basic: ({ event }) => {
    return [
      [
        {
          kind: "date",
          title: "Reported Incident Date",
          value: event.datetime || event.date || ``,
        },
        {
          kind: "text",
          title: "Location",
          value: event.location || `—`,
        },
        {
          kind: "text",
          title: "id",
          value: event.civId || `—`,
        },
      ],
      [{ kind: "line-break", times: 0.4 }],
      [
        {
          kind: "text",
          title: "Summary",
          value: event.description || ``,
          scaleFont: 1.1,
        },
      ],
    ];
  },
  sourced: ({ event }) => {
    return [
      [{ kind: "title", value: event.location || event.description || `—` }],
      [
        {
          kind: "data",
          title: "Reported date",
          value: makeNiceDate(event.datetime || event.date || ``),
        },
        { kind: "data", title: "Incident", value: event.civId || `—` },
      ],
      ...(event.location && event.description
        ? [[{ kind: "text", value: event.description }]]
        : []),
      [
        {
          kind: "sources",
          values: event.sources.flatMap((source) => [
            source.paths.map((p) => ({
              kind: "media",
              title: "Media",
              value: [
                { src: p, title: null, graphic: event.graphic === "TRUE" },
              ],
            })),
          ]),
        },
      ],
    ];
  },
};

export const Card = ({
  content = [],
  isLoading = true,
  cardIdx = -1,
  onSelect = () => {},
  sources = [],
  isSelected = false,
  isCollapsible = false,
  language = "en-US",
  theme,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const toggle = () => setIsOpen(!isOpen);

  // NB: should be internationalized.
  const renderTime = (field) => (
    <CardTime
      language={language}
      timelabel={makeNiceDate(field.value)}
      {...field}
    />
  );

  const renderCaret = () =>
    sources.length === 0 && (
      <CardCaret toggle={() => toggle()} isOpen={isOpen} />
    );

  const renderMedia = ({ media, idx, cardIdx }) => {
    return (
      <CardMedia
        key={idx}
        cardIdx={cardIdx}
        src={media.src}
        title={media.title}
        graphic={media.graphic}
      />
    );
  };

  function renderField(field, cardIdx) {
    switch (field.kind) {
      case "media":
        return (
          <div className="card-cell">
            {field.value.map((media, idx) => {
              return renderMedia({ media, idx, cardIdx });
            })}
          </div>
        );
      case "line":
        return (
          <div style={{ height: `1rem`, width: `100%` }}>
            <hr />
          </div>
        );
      case "line-break":
        return (
          <div style={{ height: `${field.times || 1}rem`, width: `100%` }} />
        );
      case "item":
        // this is like a span
        return null;
      case "markdown":
        return <CardCustom {...field} />;
      case "tag":
        return (
          <div
            className="card-cell m0"
            style={{
              textTransform: `uppercase`,
              fontSize: `.8em`,
              lineHeight: `.8em`,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: `flex-${field.align || `start`}`,
              }}
            >
              {field.value}
            </div>
          </div>
        );
      case "button":
        return (
          <div className="card-cell">
            {field.title && <h3>{field.title}</h3>}
            {/* <div className="card-row"> */}
            {field.value.map((t, idx) => (
              <CardButton key={`card-button-${idx}`} {...t} />
            ))}
            {/* </div> */}
          </div>
        );
      case "text":
        return !isEmptyString(field.value) && <CardText {...field} />;
      case "title":
        return <h2 className="card-title">{field.value}</h2>;
      case "data":
        return (
          <div className="card-cell">
            <h3>{field.title}</h3>
            <div className="card-data">{field.value}</div>
          </div>
        );
      case "date":
        return renderTime(field);
      case "links":
        return (
          <div className="card-cell">
            {field.title && <h3>{field.title}</h3>}
            <div className="card-row m0">
              {field.value.map(({ text, href }, idx) => (
                <a href={href} key={`card-links-url-${idx}`}>
                  {text}
                </a>
              ))}
            </div>
          </div>
        );
      case "list":
        // Only render if some of the list's strings are non-empty
        const shouldFieldRender =
          !!field.value.length &&
          !!field.value.filter((s) => !isEmptyString(s)).length;
        return shouldFieldRender ? (
          // <div className="card-cell">
          <div>
            {field.title && <h3>{field.title}</h3>}
            <div className="card-row m0">
              {field.value.map((t, idx) => (
                <CardText key={`card-list-text-${idx}`} value={t} {...t} />
              ))}
            </div>
          </div>
        ) : null;
      default:
        return null;
    }
  }

  function renderRow(row, cardIdx, salt) {
    return (
      <div className="card-row" key={hash({ ...row, salt })}>
        {row.map((field) => (
          // src by src meaning wrapGrahpic must be called around a map of renderField for sources
          <span key={hash({ ...field, row: row })}>
            {renderField(field, cardIdx)}
          </span>
        ))}
      </div>
    );
  }

  // TODO: render afterCaret appropriately from props
  sources = [];

  const isTitled = content[0]?.[0]?.kind === "title";
  const title = content[0]?.[0]?.value;
  const isListed = isCollapsible && isTitled;
  const media = content
    .filter((row) => row[0].kind === "sources")
    .flatMap((row) => row[0].values.flat().flatMap((field) => field.value));

  const renderBody = () => (
    <>
      <div className="card-body">
        {content
          .slice(isListed ? 1 : 0)
          .filter((row) => row[0].kind !== "sources")
          .map((row) => renderRow(row, cardIdx))}
      </div>
      {media.length > 0 && (
        <Sources
          media={media}
          title={title}
          theme={theme}
          language={language}
        />
      )}
    </>
  );

  /** One line per event, so many of them can be compared before opening one */
  const renderListed = () => {
    const { source, sources: sourcesCopy } = copy[language].cardstack.count;
    const summary = content.flat().find((field) => field.kind === "text");

    return (
      <details
        name="event-card"
        onToggle={({ currentTarget }) => {
          setIsOpen(currentTarget.open);
          // the one that was open closes, which moves this one
          if (currentTarget.open) currentTarget.scrollIntoView();
        }}
      >
        <summary>
          <span>
            <h2>{title}</h2>
            {summary && <small className="card-summary">{summary.value}</small>}
            <small className="card-data">
              {(media.length === 1 ? source : sourcesCopy).replace(
                "%n",
                media.length
              )}
            </small>
          </span>
          <i className="material-icons" aria-hidden="true">
            expand_more
          </i>
        </summary>
        {/* posts only load for the event that is open */}
        {isOpen && renderBody()}
      </details>
    );
  };

  return (
    <li
      key={hash(content)}
      className={`event-card ${isSelected ? "selected" : ""}`}
      onClick={onSelect}
    >
      {isListed ? renderListed() : renderBody()}

      {/* {isOpen && (
        <div className="card-bottomhalf">
          {sources.map(() => (
            <div className="card-row"></div>
          ))}
        </div>
      )} */}
      {sources.length > 0 ? renderCaret() : null}
    </li>
  );
};
