import { typeForPath } from "../../../common/utilities";
import TwitterTweet from "./TwitterTweet";
import TelegramPostEmbed from "./TelegramEmbed";
import copy from "../../../common/data/copy.json";

const TWEET_ID = /\/status\/([0-9]+)/;

const SITES = {
  "t.me": "Telegram",
  "facebook.com": "Facebook",
  "youtube.com": "YouTube",
  "youtu.be": "YouTube",
  "instagram.com": "Instagram",
  "tiktok.com": "TikTok",
  "vk.com": "VK",
  "drive.google.com": "Google Drive",
};

/** A source that can't be shown here: says where it leads before opening it */
const SourceLink = ({ src, language = "en-US" }) => {
  const { open_on: openOn, private_channel: privateChannel } =
    copy[language].cardstack;
  const host = URL.canParse(src)
    ? new URL(src).hostname.replace(/^www\./, "")
    : src;

  return (
    <a className="media-link" href={src} target="_blank" rel="noreferrer">
      <span>
        <strong>{openOn.replace("%s", SITES[host] || host)}</strong>
        <small>
          {src.includes("//t.me/c/")
            ? privateChannel
            : src.replace(/^https?:\/\/(www\.)?/, "")}
        </small>
      </span>
      <i className="material-icons" aria-hidden="true">
        open_in_new
      </i>
    </a>
  );
};

const Media = ({
  src: path,
  title,
  graphic,
  theme,
  language,
  isRevealed,
  onReveal,
}) => {
  // A few sources come without the protocol
  const src = /^\w+(\.\w+)+\//.test(path) ? `https://${path}` : path;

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
      <video
        className="media"
        src={src}
        controls
        playsInline
        preload="metadata"
      >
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

  return <SourceLink src={src} language={language} />;
};

export default Media;
