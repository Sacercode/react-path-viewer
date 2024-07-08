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
    append,
}) {
    function backToPath(index) {
        var tmp = [...currentPath];
        while(tmp.length - 1 !== index) {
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

    const pathElement = (
        <div className="path">
            {currentPath.length > 0 && (
                <Fragment>
                    {goBack && (
                        <span
                            onClick={triggerChangeWith(goBack)}
                        >◀️</span>
                    )}
                    { goHome && (
                        <span
                            onClick={triggerChangeWith(goHome)}
                        >🏠</span>
                    )}
                </Fragment>
            )}
            &nbsp;/&nbsp;
            { currentPath.map(
                (path, index) => {
                    const displayLastElement = index === currentPath.length - 1 && LastPathElement;
                    return (
                        <span
                            onClick={
                                () => {
                                    if (!displayLastElement) {
                                        backToPath(index);
                                    }
                                }
                            }
                        >
                            {index !== 0 && " / "}
                            
                            {displayLastElement ? (
                                <LastPathElement path={path}/>
                            ) : 
                                path
                            }
                        </span>
                    )
                }
            )}
        </div>
    );

    if (prepend || append) {
        return (
            <div className="path__wrapper">
                { prepend }
                { pathElement }
                { append }
            </div>
        );
    } else {
        return pathElement;
    }
}

export default PathViewer