// happy-dom has no Web Animations API on every element. Core asks elements
// for their animations when a popup closes, so an element answers with none.
Element.prototype.getAnimations ??= () => []
