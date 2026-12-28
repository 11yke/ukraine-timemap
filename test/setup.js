require("@testing-library/jest-dom");

// HACK
global.fetch = () => Promise.resolve();

// jsdom has no modal dialogs
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
HTMLDialogElement.prototype.close = function () {
  this.open = false;
};
