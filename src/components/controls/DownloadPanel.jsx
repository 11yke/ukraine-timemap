import { DownloadButton } from "./DownloadButton";

const DownloadPanel = ({ language, title, description, domain }) => {
  return (
    <div>
      <div className="sticky-header">
        <h2>{title}</h2>
      </div>
      <div
        className="panel-description"
        dangerouslySetInnerHTML={{
          __html: description,
        }}
      />
      <div className="download-rows">
        <DownloadButton language={language} domain={domain} format="csv" />
        <DownloadButton language={language} domain={domain} format="json" />
        <DownloadButton language={language} domain={domain} format="api" />
      </div>
    </div>
  );
};

export default DownloadPanel;
