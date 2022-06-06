import './App.css';
import PathViewer from '../components';
import { usePath } from 'use-path';
import React, { useState } from 'react';

function App() {
    const pathData = usePath()
    const [target, setTarget] = useState("");

    return (
        <>
            <PathViewer
                {...pathData}
            />

            <input value={target} onChange={ e => setTarget(e.target.value) }/>
            <button
                onClick={
                    () => {
                        pathData.goTo(target);
                        setTarget("");
                    }
                }
            >
                Go
            </button>
        </>
    );
}

export default App;