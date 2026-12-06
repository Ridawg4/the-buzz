import {useEffect, useRef, useState} from "react";
import "../pages/css/MessagePopup.css"

function MessagePopup({message, severity, isVisible, setIsVisible}) {
    const [counter, setCounter] = useState(0);

    const closePopup = () => {
        setIsVisible(false)
    }

    useEffect(() => {
        setCounter(0)
        let removeInterval = setInterval(() => {
            clearInterval(counterInterval)
            setIsVisible(false)
        }, 5000)
        let counterInterval = setInterval(() => {
            setCounter((prev) => Math.floor(prev + 1))
        }, 50)

        return () => {
            clearInterval(removeInterval)
            clearInterval(counterInterval)
        }
    }, [isVisible])

    const setHeaderText = () => {
        if(severity === "error") {
            return (
                    <h3>An Error Has Occurred</h3>
            )
        }
        if(severity === "warning") {
            return (
                    <h3>Notice</h3>
            )
        }

        if(severity === "success") {
            return (
                    <h3>Notice</h3>
            )
        }
    }

    const isPopupVisible = () => {
        if(isVisible) {
                    return (
                        <div className={"message-popup " + severity}>
                            {setHeaderText()}
                            <p>{message}</p>
                            <button onClick={closePopup}>Close</button>
                            <progress className="message-progress-bar" max={100}
                                      value={counter}/>
                        </div>
                    )
        } else {
            return null;
        }
    }

    return (isPopupVisible())
}

export default MessagePopup;