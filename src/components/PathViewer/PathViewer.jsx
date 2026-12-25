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
    append,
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

    useEffect(
        () => {
            setHistory([...history, "/" + currentPath.join('/')]);
        }, [currentPath]
    )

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
    const pathToDisplay = previousPathIncludeCurrent ?
        lastHistory.replace("/", "").split("/")
    :
        currentPath
    ;

    const pathElement = (
        <div className="path-viewer">
            <div className="path-viewer__actions">
                {!(currentPath.length === 0 && hideButtonsWhenEmptyPath) && (
                    <Fragment>
                        { goBack && (
                            <span
                                data-testid="back-button"
                                className="clickable"
                                onClick={triggerChangeWith(goBack)} 
                            >◀️</span>
                        )}
                        { goHome && (
                            <span
                                data-testid="home-button"
                                className="clickable"
                                onClick={triggerChangeWith(goHome)}
                            >🏠</span>
                        )}
                    </Fragment>
                )}
            </div>
            <div className="path">
                &nbsp;/&nbsp;
                { pathToDisplay.map(
                    (path, index) => {
                        const isLastElement = index === currentPath.length - 1;
                        const displayLastElement = isLastElement && LastPathElement;
                        const isOldPath = previousPathIncludeCurrent && index >= currentPath.length;
                        return (
                            <Fragment key={index}>
                                {index !== 0 && " / "}
                                
                                <span
                                    className={`path__element ${!isLastElement && "clickable"} ${isOldPath ? "old-path" : ""}`}
                                    onClick={
                                        () => {
                                            if (!displayLastElement && !isLastElement) {
                                                if (previousPathIncludeCurrent) {
                                                    goTo("/" + pathToDisplay.splice(0, index + 1).join("/"));
                                                } else {
                                                    goBack(index)
                                                }
                                            }
                                        }
                                    }
                                >   
                                    {displayLastElement ? (
                                        <LastPathElement path={path}/>
                                    ) : 
                                        path
                                    }
                                    {(suggestedKeys && suggestedKeys[index]) && (
                                        <select
                                            onClick={e => e.stopPropagation()}
                                            onChange={
                                                (e) => {
                                                    const path = [...pathToDisplay];
                                                    path.splice(index, 1, e.target.value); 
                                                    const newPath = "/" + path.join("/") + "/";
                                                    console.log("newPath", newPath);
                                                    goTo(newPath);
                                                }
                                            }
                                        >
                                            <option value=""></option>
                                            {suggestedKeys[index].map(
                                                (key, keyIndex) => (
                                                    <option
                                                        key={keyIndex}
                                                        value={key}
                                                    >
                                                        {key}
                                                    </option>
                                                )
                                            )}
                                        </select>
                                    )}
                                </span>
                            </Fragment>
                        )
                    }
                )}
            </div>
        </div>
    );
    
    return (
        <div className="path__wrapper">
            { prepend }
            { pathElement }
            { append }
            {history && (
                <div id="path-history">
                    <label title="History" htmlFor="history-select">
                        ⏲️
                    </label>
                    <select 
                        id="history-select"
                        name="history-select"
                        onChange={
                            (e) => {
                                const index = history.indexOf(e.target.value);
                                history.splice(index, history.length - index);
                                setHistory(history);
                                pathData.goTo(e.target.value);
                            }
                        }
                    >
                        <option value=""></option>
                        {history.map(
                            (path, index) => (
                                <option
                                    key={index}
                                    value={path}
                                >
                                    {path}
                                </option>
                            )
                        )}
                    </select>
                </div>
            )}
        </div>
    );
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

export default PathViewer