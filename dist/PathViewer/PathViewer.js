"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;

require("core-js/modules/web.dom-collections.iterator.js");

var _react = _interopRequireWildcard(require("react"));

function _getRequireWildcardCache(nodeInterop) { if (typeof WeakMap !== "function") return null; var cacheBabelInterop = new WeakMap(); var cacheNodeInterop = new WeakMap(); return (_getRequireWildcardCache = function _getRequireWildcardCache(nodeInterop) { return nodeInterop ? cacheNodeInterop : cacheBabelInterop; })(nodeInterop); }

function _interopRequireWildcard(obj, nodeInterop) { if (!nodeInterop && obj && obj.__esModule) { return obj; } if (obj === null || typeof obj !== "object" && typeof obj !== "function") { return { default: obj }; } var cache = _getRequireWildcardCache(nodeInterop); if (cache && cache.has(obj)) { return cache.get(obj); } var newObj = {}; var hasPropertyDescriptor = Object.defineProperty && Object.getOwnPropertyDescriptor; for (var key in obj) { if (key !== "default" && Object.prototype.hasOwnProperty.call(obj, key)) { var desc = hasPropertyDescriptor ? Object.getOwnPropertyDescriptor(obj, key) : null; if (desc && (desc.get || desc.set)) { Object.defineProperty(newObj, key, desc); } else { newObj[key] = obj[key]; } } } newObj.default = obj; if (cache) { cache.set(obj, newObj); } return newObj; }

function PathViewer(_ref) {
  let {
    prepend,
    currentPath,
    setCurrentPath,
    goBack,
    goHome,
    lastPathElement,
    onChange,
    append
  } = _ref;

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

  const pathElement = /*#__PURE__*/_react.default.createElement("div", {
    className: "path"
  }, currentPath.length > 0 && /*#__PURE__*/_react.default.createElement(_react.Fragment, null, goBack && /*#__PURE__*/_react.default.createElement("span", {
    onClick: triggerChangeWith(goBack)
  }, "\u25C0\uFE0F"), goHome && /*#__PURE__*/_react.default.createElement("span", {
    onClick: triggerChangeWith(goHome)
  }, "\uD83C\uDFE0")), "\xA0/\xA0", currentPath.map((path, index) => /*#__PURE__*/_react.default.createElement("span", {
    onClick: () => {
      backToPath(index);
    },
    key: path
  }, index !== 0 && " / ", path, index === currentPath.length - 1 && " ")), lastPathElement);

  if (prepend || append) {
    return /*#__PURE__*/_react.default.createElement("div", {
      className: "path__wrapper"
    }, prepend, pathElement, append);
  } else {
    return pathElement;
  }
}

var _default = PathViewer;
exports.default = _default;