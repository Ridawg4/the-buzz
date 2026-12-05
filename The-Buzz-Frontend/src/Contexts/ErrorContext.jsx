
import ErrorPopup from "../Components/ErrorPopup.jsx";
import {createContext, useContext, useState} from "react";


const ErrorContext = createContext(null);

export function ErrorContextProvider({ children }) {
    const [errorObject, setErrorObject] = useState({});
    const [isErrorVisible, setIsErrorVisible] = useState(false);

    const setError = (error) => {
        if(error === null || error === undefined) {
            setErrorObject({message: "An unknown error has occurred", severity: "error"})
        } else {
            if (typeof error === "string") {
                setErrorObject({message: error, severity: "error"})
            } else {
                setErrorObject({message: error.message, severity: "error"})
            }
        }
        setIsErrorVisible(true)
    }

    return (<ErrorContext.Provider value={{ setError }}>
        <ErrorPopup severity={errorObject.severity} errorMessage={errorObject.message}
                    isVisible={isErrorVisible} setIsVisible={setIsErrorVisible}/>
        {children}
    </ErrorContext.Provider>)
}

export function useError() {
    const context = useContext(ErrorContext);
    if(context === null){
        throw new Error("errorContext must be defined");
    }
    return context;
}