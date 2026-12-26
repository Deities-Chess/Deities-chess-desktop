// No store: the desktop app on its own. Everything here quietly does nothing.
module.exports = {
  name: "none",
  init: () => true,
  user: () => null, // the store account, if any
  unlockAchievement: async () => false,
  setRichPresence: async () => false,
  shutdown: () => {},
};
