export const applications = {
  arcade: ["Arcade","terminal.png"],
  world: ["World Intelligence", "world.svg"],
  slack: ["Ask Rito", "slack.svg"],
  studio: ["Data Studio", "studio.svg"],
  journal: ["Now & Books", "books.svg"],
  note: ["Sticky note", "note.svg"],
  finder: ["Portfolio", "finder.png"],
  safari: ["Safari", "safari.png"],
  photos: ["Gallery", "photos.png"],
  contact: ["Contact", "contact.png"],
  terminal: ["Terminal", "terminal.png"],
  resume: ["Resume", "pdf.png"],
  about: ["About Rito", "rito02.jpg"],
  txtfile: ["Document", "txt.png"],
  imgfile: ["Preview", "image.png"],
};

export const dockApps = ["finder", "safari", "photos", "contact", "terminal", "slack", "studio", "world", "resume"];
export const navLinks = ["finder", "about", "contact", "resume"];
export const INITIAL_Z_INDEX = 10;
export const WINDOW_CONFIG = Object.fromEntries(Object.keys(applications).map(name =>
  [name, { isOpen: false, minimized: false, maximized: false, zIndex: 0, data: null }]
));
