import React, { Fragment, useEffect, useState } from "react";
import { usePath } from "@sacercode/react-use-path";
import "./PathViewer.scss";

function PathViewer({
    pathData,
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
    const pathToDisplay = previousPathIncludeCurrent ?
        lastHistory.replace("/", "").split("/")
    :
        currentPath
    ;
    console.log("pathToDisplay", pathToDisplay);

    const pathElement = (
        <div className="path-viewer">
            <div className="path-viewer__actions">
                {currentPath.length > 0 && (
                    <Fragment>
                        { goBack && (
                            <span
                                className="clickable"
                                onClick={triggerChangeWith(goBack)} 
                            >◀️</span>
                        )}
                        { goHome && (
                            <span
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
                            <>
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
                            </>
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
            {history && (
                <select 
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
            )}
            { append }
        </div>
    );
}

export default PathViewer