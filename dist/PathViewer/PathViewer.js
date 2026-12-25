import React, { Fragment, useEffect, useState } from "react";
import { usePath } from "@sacercode/react-use-path";
import "./PathViewer.scss";
function PathViewer({
  pathData,
  hideButtonsWhenEmptyPath = true,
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
        onChange(currentPath);
      }
    };
  }
  const lastHistory = history[history.length - 2];
  const previousPathIncludeCurrent = lastHistory && lastHistory.includes(currentPathString);
  const pathToDisplay = previousPathIncludeCurrent ? lastHistory.replace("/", "").split("/") : currentPath;
  const pathElement = /*#__PURE__*/React.createElement("div", {
    className: "path-viewer"
  }, /*#__PURE__*/React.createElement("div", {
    className: "path-viewer__actions"
  }, !(currentPath.length === 0 && hideButtonsWhenEmptyPath) && /*#__PURE__*/React.createElement(Fragment, null, goBack && /*#__PURE__*/React.createElement("span", {
    "data-testid": "back-button",
    className: "clickable",
    onClick: triggerChangeWith(goBack)
  }, "\u25C0\uFE0F"), goHome && /*#__PURE__*/React.createElement("span", {
    "data-testid": "home-button",
    className: "clickable",
    onClick: triggerChangeWith(goHome)
  }, "\uD83C\uDFE0"))), /*#__PURE__*/React.createElement("div", {
    className: "path"
  }, "\xA0/\xA0", pathToDisplay.map((path, index) => {
    const isLastElement = index === currentPath.length - 1;
    const displayLastElement = isLastElement && LastPathElement;
    const isOldPath = previousPathIncludeCurrent && index >= currentPath.length;
    return /*#__PURE__*/React.createElement(Fragment, {
      key: index
    }, index !== 0 && " / ", /*#__PURE__*/React.createElement("span", {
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
  }, prepend, pathElement, append, history && /*#__PURE__*/React.createElement("div", {
    id: "path-history"
  }, /*#__PURE__*/React.createElement("label", {
    title: "History",
    htmlFor: "history-select"
  }, "\u23F2\uFE0F"), /*#__PURE__*/React.createElement("select", {
    id: "history-select",
    name: "history-select",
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
  }, path)))));
}
export const schema = {
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "title": "PathViewer React Component",
  "description": "Visualize a path to a specific resource.",
  "properties": {
    "pathData": {
      "type": "object",
      "description": "Path data object containing navigation methods and current path state",
      "properties": {
        "currentPath": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Array of path segments representing the current path"
        },
        "currentPathString": {
          "type": "string",
          "description": "String representation of the current path"
        },
        "setCurrentPath": {
          "type": "function",
          "description": "Function to set the current path"
        },
        "goTo": {
          "type": "function",
          "description": "Function to navigate to a specific path"
        },
        "goBack": {
          "type": "function",
          "description": "Function to navigate back in the path"
        },
        "goHome": {
          "type": "function",
          "description": "Function to navigate to the root path"
        }
      }
    },
    "hideButtonsWhenEmptyPath": {
      "type": "boolean",
      "default": true,
      "description": "Whether to hide navigation buttons when the path is empty"
    },
    "suggestedKeys": {
      "type": "array",
      "items": {
        "type": "array",
        "items": {
          "type": "string"
        }
      },
      "description": "Array of arrays containing suggested keys for each path level"
    },
    "LastPathElement": {
      "type": "function",
      "description": "React component to render the last path element"
    },
    "onChange": {
      "type": "function",
      "description": "Callback function triggered when path changes"
    },
    "prepend": {
      "description": "React node to render before the path viewer"
    },
    "append": {
      "description": "React node to render after the path viewer"
    }
  },
  "additionalProperties": false
};
export default PathViewer;