import React, { Fragment, useEffect, useState } from "react";
import { usePath } from "@sacercode/react-use-path";
import "./PathViewer.scss";
function PathViewer({
  pathData,
  suggestedKeys,
  LastPathElement,
  onChange,
  prepend,
  append
}) {
  const [history, setHistory] = useState([]);
  const {
    currentPath,
    currentPathString,
    setCurrentPath,
    goTo,
    goBack,
    goHome
  } = pathData || usePath();
  useEffect(() => {
    setHistory([...history, "/" + currentPath.join('/')]);
  }, [currentPath]);
  function triggerChangeWith(fn) {
    return () => {
      fn();
      if (onChange) {
        onChange();
      }
    };
  }
  console.log("");
  console.log("currentPathString : %o", currentPathString);
  console.log("history", history);
  const lastHistory = history[history.length - 2];
  const previousPathIncludeCurrent = lastHistory && lastHistory.includes(currentPathString);
  console.log("previousPathIncludeCurrent", previousPathIncludeCurrent);
  const pathToDisplay = previousPathIncludeCurrent ? lastHistory.replace("/", "").split("/") : currentPath;
  console.log("pathToDisplay", pathToDisplay);
  const pathElement = /*#__PURE__*/React.createElement("div", {
    className: "path-viewer"
  }, /*#__PURE__*/React.createElement("div", {
    className: "path-viewer__actions"
  }, currentPath.length > 0 && /*#__PURE__*/React.createElement(Fragment, null, goBack && /*#__PURE__*/React.createElement("span", {
    className: "clickable",
    onClick: triggerChangeWith(goBack)
  }, "\u25C0\uFE0F"), goHome && /*#__PURE__*/React.createElement("span", {
    className: "clickable",
    onClick: triggerChangeWith(goHome)
  }, "\uD83C\uDFE0"))), /*#__PURE__*/React.createElement("div", {
    className: "path"
  }, "\xA0/\xA0", pathToDisplay.map((path, index) => {
    const isLastElement = index === currentPath.length - 1;
    const displayLastElement = isLastElement && LastPathElement;
    const isOldPath = previousPathIncludeCurrent && index >= currentPath.length;
    return /*#__PURE__*/React.createElement(React.Fragment, null, index !== 0 && " / ", /*#__PURE__*/React.createElement("span", {
      className: `path__element ${!isLastElement && "clickable"} ${isOldPath ? "old-path" : ""}`,
      onClick: () => {
        if (!displayLastElement && !isLastElement) {
          if (previousPathIncludeCurrent) {
            goTo("/" + pathToDisplay.splice(0, index + 1).join("/"));
          } else {
            goBack(index);
          }
        }
      }
    }, displayLastElement ? /*#__PURE__*/React.createElement(LastPathElement, {
      path: path
    }) : path, suggestedKeys && suggestedKeys[index] && /*#__PURE__*/React.createElement("select", {
      onClick: e => e.stopPropagation(),
      onChange: e => {
        const path = [...pathToDisplay];
        path.splice(index, 1, e.target.value);
        const newPath = "/" + path.join("/") + "/";
        console.log("newPath", newPath);
        goTo(newPath);
      }
    }, /*#__PURE__*/React.createElement("option", {
      value: ""
    }), suggestedKeys[index].map((key, keyIndex) => /*#__PURE__*/React.createElement("option", {
      key: keyIndex,
      value: key
    }, key)))));
  })));
  return /*#__PURE__*/React.createElement("div", {
    className: "path__wrapper"
  }, prepend, pathElement, history && /*#__PURE__*/React.createElement("select", {
    onChange: e => {
      const index = history.indexOf(e.target.value);
      history.splice(index, history.length - index);
      setHistory(history);
      pathData.goTo(e.target.value);
    }
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }), history.map((path, index) => /*#__PURE__*/React.createElement("option", {
    key: index,
    value: path
  }, path))), append);
}
export default PathViewer;