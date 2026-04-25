import './Configurator.css';
import PathViewer from '..';
import { usePath } from '@sacercode/react-use-path';
import React, { useRef } from 'react';

function Configurator() {
    const pathData = usePath();
    const targetPathInputRef = useRef(null);

    return (
        <>
            <PathViewer
                pathData={pathData}
                suggestedKeys={[
                    ["key1", "key2", "key3"],
                    ["subkey1", "subkey2"],
                    ["finalKey"]
                ]}
            />

            <input ref={targetPathInputRef} />
            <button
                onClick={
                    () => {
                        pathData.goTo(targetPathInputRef.current.value);
                        targetPathInputRef.current.value = "";
                    }
                }
            >
                Go
            </button>
        </>
    );
}

export default Configurator;