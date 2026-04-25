import React, { useState, useReducer } from "react";
export default function ConfiguratorTemplate({
  component: Component,
  customConfig,
  schema,
  defaultProps
}) {
  const [previousProps, setPreviousProps] = useState(defaultProps);
  const [props, setProps] = useState(defaultProps);

  // Update props if defaultProps change
  if (JSON.stringify(previousProps) !== JSON.stringify(defaultProps)) {
    setPreviousProps(defaultProps);
    setProps(defaultProps);
  }

  // Reducer to manage props state
  const [state, dispatch] = useReducer((state, action) => {
    return {
      ...state,
      [action.key]: action.value
    };
  }, {});

  // Handle changes to input fields
  const handleChange = (key, type, event) => {
    let value;
    switch (type) {
      case "string":
        value = event.target.value;
        break;
      case "number":
        value = Number(event.target.value);
        break;
      case "boolean":
        value = event.target.checked;
        break;
      default:
        value = event.target.value;
    }
    setProps(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Render input fields based on schema
  const renderField = (key, config) => {
    const type = config.type;
    const label = config.title || key;
    const value = props[key];
    switch (type) {
      case "string":
        return /*#__PURE__*/React.createElement("div", {
          key: key
        }, /*#__PURE__*/React.createElement("label", null, label), /*#__PURE__*/React.createElement("input", {
          type: "text",
          value: value,
          onChange: e => handleChange(key, "string", e)
        }));
      case "number":
        return /*#__PURE__*/React.createElement("div", {
          key: key
        }, /*#__PURE__*/React.createElement("label", null, label), /*#__PURE__*/React.createElement("input", {
          type: "number",
          value: value,
          onChange: e => handleChange(key, "number", e)
        }));
      case "boolean":
        return /*#__PURE__*/React.createElement("div", {
          key: key
        }, /*#__PURE__*/React.createElement("label", null, /*#__PURE__*/React.createElement("input", {
          type: "checkbox",
          checked: value,
          onChange: e => handleChange(key, "boolean", e)
        }), label));
      default:
        return null;
    }
  };
  const properties = schema.properties || {};
  const code = `import { usePath } from "@sacercode/react-use-path";\n
import PathViewer from "@sacercode/react-path-viewer";\n
function MyComponent() {\n
  const pathData = usePath();\n
  [...]
  return (
      <PathViewer
          ${
  // get first level of props only for code example
  Object.entries(props).map(([key, value]) => {
    if (typeof value === "string") {
      return `${key}="${value}"`;
    } else if (typeof value === "boolean") {
      return `${key}={${value}}`;
    } else {
      return `${key}={${JSON.stringify(value)}}`;
    }
  }).join("\n          ")}
      />
  );
}
`;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      gap: "2rem"
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h1", null, schema.title || "Component Test"), /*#__PURE__*/React.createElement("p", null, schema.description)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "Configuration"), customConfig && /*#__PURE__*/React.createElement("div", null, customConfig), Object.entries(properties).map(([key, config]) => renderField(key, config))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "Preview"), /*#__PURE__*/React.createElement(Component, props)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "Code"), /*#__PURE__*/React.createElement("textarea", {
    readOnly: true,
    value: code,
    style: {
      width: "100%",
      height: "300px"
    }
  })));
}