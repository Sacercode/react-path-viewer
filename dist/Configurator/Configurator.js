import React, { useRef, useState } from 'react';
import { usePath } from '@sacercode/react-use-path';
import PathViewer, { schema } from '../PathViewer/PathViewer';
import ConfiguratorTemplate from './ConfiguratorTemplate';
import './Configurator.scss';
function Configurator() {
  const pathData = usePath();
  const [hideButtonsWhenEmptyPath, setHideButtonsWhenEmptyPath] = useState(false);
  const [suggestedKeys, setSuggestedKeys] = useState([["key1", "key2", "key3"], ["subkey1", "subkey2"], ["finalKey"]]);
  const targetPathInputRef = useRef(null);
  return /*#__PURE__*/React.createElement(ConfiguratorTemplate, {
    component: PathViewer,
    schema: schema,
    customConfig: /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("input", {
      placeholder: "/your/../path/here",
      ref: targetPathInputRef
    }), /*#__PURE__*/React.createElement("button", {
      onClick: () => {
        pathData.goTo(targetPathInputRef.current.value);
        targetPathInputRef.current.value = "";
      }
    }, "Go to path")),
    defaultProps: {
      hideButtonsWhenEmptyPath,
      suggestedKeys,
      pathData
    }
  });
}
export default Configurator;