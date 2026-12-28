import { typeForPath } from "../../../common/utilities";
import TwitterTweet from "./TwitterTweet";
import TelegramPostEmbed from "./TelegramEmbed";

const TWEET_ID = /\/status\/([0-9]+)/;

const Media = ({ src, title, graphic, theme, isRevealed, onReveal }) => {
  if (graphic && !isRevealed) {
    return (
      <button className="media-cover" onClick={onReveal}>
        <strong>Graphic content</strong>
        Click here to show
      </button>
    );
  }

  if (src === "HIDDEN") {
    return (
      <div className="media-cover">
        <strong>Source hidden</strong>
        Privacy concerns
      </div>
    );
  }

  const isDark = theme !== "light";
  const type = typeForPath(src);

  if (type === "Video") {
    return (
      <video className="media" src={src} controls playsInline preload="metadata">
        <track kind="captions" />
      </video>
    );
  }
  if (type === "Image") {
    return <img className="media" src={src} alt={title || ""} loading="lazy" />;
  }
  if (type === "Telegram" && !src.includes("https://t.me/c/")) {
    return (
      <div className="media">
        <TelegramPostEmbed src={src} isDark={isDark} />
      </div>
    );
  }
  if (type === "Tweet" && TWEET_ID.test(src)) {
    return (
      <div className="media">
        <TwitterTweet
          tweetId={TWEET_ID.exec(src)[1]}
          options={{ conversation: "none", theme: isDark ? "dark" : "light" }}
        />
      </div>
    );
  }

  // Everything else opens at the source: name the site, so readers know where
  // the link goes
  const host = URL.canParse(src) ? new URL(src).hostname : src;
  return (
    <a className="media-link" href={src} target="_blank" rel="noreferrer">
      {host.replace(/^www\./, "")}
      <i className="material-icons" aria-hidden="true">
        open_in_new
      </i>
    </a>
  );
};

export default Media;
