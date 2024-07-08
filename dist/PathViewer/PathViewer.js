import React, { Fragment } from "react";
import "./PathViewer.scss";

function PathViewer({
  prepend,
  currentPath,
  setCurrentPath,
  goBack,
  goHome,
  goTo,
  LastPathElement,
  onChange,
  append
}) {
  function backToPath(index) {
    var tmp = [...currentPath];

    while (tmp.length - 1 !== index) {
      tmp.pop();
    }

    setCurrentPath(tmp);

    if (onChange) {
      onChange();
    }
  }

  function triggerChangeWith(fn) {
    return () => {
      fn();

      if (onChange) {
        onChange();
      }
    };
  }

  const pathElement = /*#__PURE__*/React.createElement("div", {
    className: "path"
  }, currentPath.length > 0 && /*#__PURE__*/React.createElement(Fragment, null, goBack && /*#__PURE__*/React.createElement("span", {
    onClick: triggerChangeWith(goBack)
  }, "\u25C0\uFE0F"), goHome && /*#__PURE__*/React.createElement("span", {
    onClick: triggerChangeWith(goHome)
  }, "\uD83C\uDFE0")), "\xA0/\xA0", currentPath.map((path, index) => {
    const displayLastElement = index === currentPath.length - 1 && LastPathElement;
    return /*#__PURE__*/React.createElement("span", {
      onClick: () => {
        if (!displayLastElement) {
          backToPath(index);
        }
      }
    }, index !== 0 && " / ", displayLastElement ? /*#__PURE__*/React.createElement(LastPathElement, {
      path: path
    }) : path);
  }));

  if (prepend || append) {
    return /*#__PURE__*/React.createElement("div", {
      className: "path__wrapper"
    }, prepend, pathElement, append);
  } else {
    return pathElement;
  }
}

export default PathViewer;