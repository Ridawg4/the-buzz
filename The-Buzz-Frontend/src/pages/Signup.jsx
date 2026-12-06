import "./css/signup.css"
import {useContext, useState} from "react";
import {useNavigate} from "react-router-dom";
import {useUserAuth} from "../Contexts/UserContext.jsx";
import {useMessage} from "../Contexts/MessageContext.jsx";

function Signup() {
    const [emailExistsError, setEmailExistsError] = useState(false);
    const [passwordMatchError, setPasswordMatchError] = useState(false);
    const [passwordMissingError, setPasswordMissingError] = useState(false);
    const [usernameMissingError, setUsernameMissingError] = useState(false);
    const [emailMissingError, setEmailMissingError] = useState(false);
    const { signup, checkIfEmailIsNew } = useUserAuth();
    const navigate = useNavigate();
    const {setMessage} = useMessage()

    const onSignup = (event) => {
        event.preventDefault();

        const emailField = document.getElementById("email")
        const passwordField = document.getElementById("password")
        const usernameField = document.getElementById("username")
        let signupForm = new FormData();

        signupForm.append("email", emailField.value);
        signupForm.append("username", usernameField.value);
        signupForm.append("password", passwordField.value);

        if(emailField.value === "") {
            setEmailMissingError(true)
        }
        if(passwordField.value === "") {
            setPasswordMissingError(true)
        }
        if(usernameField.value === "") {
            setUsernameMissingError(true)
        }

        if(!emailExistsError && !passwordMatchError && !passwordMissingError && !usernameMissingError
            && !emailMissingError) {
            signup(signupForm);
        } else {
            setMessage("There is errors with your signup form!", "error")
        }
    };

    const checkForEmailError = async () => {
        const emailField = document.getElementById("email")
        emailField.classList.remove("error")
        setEmailMissingError(false)

        if(emailField.value !== "") {
            let result = await checkIfEmailIsNew()

            if(!result.success) {
                emailField.classList.add("error")
                setEmailExistsError(true)
            } else {
                if(emailField.classList.contains("error")) {
                    emailField.classList.remove("error")
                }
                setEmailExistsError(false)
            }
        }
    }

    const verifyPasswordsMatch = () => {
        const passwordField = document.getElementById("password")
        const verifyPasswordField = document.getElementById("verifyPassword")

        if(passwordField.value === verifyPasswordField.value) {
            setPasswordMatchError(false)
        } else {
            setPasswordMatchError(true)
        }
    }

    const removeErrorClass = (event) => {
        event.target.classList.remove("error")

        if(event.target.id === "email") {
            setEmailMissingError(false)
        }
        if(event.target.id === "username") {
            setUsernameMissingError(false)
        }
        if(event.target.id === "password") {
            console.log("cleared password missing error")
            setPasswordMissingError(false)
        }
    }

    const directToLogin = () => {
        navigate("/login");
    }

    return (
        <>
            <div id="centerdiv">
                <div id="signupDiv">
                    <h3 className="FormTitle">Create an Account</h3>
                    <form className = "SignupForm" onSubmit = {e => e.preventDefault}>
                        <label htmlFor="email">Choose an Email</label>
                        {/* Why does React choose to use onInput() for onChange,
                        practically a self-inflicted DOS waiting to happen
                        This is the better way to do this though, so*/}
                        {emailExistsError && <p className="error-text">This email already exists</p>}
                        {emailMissingError && <p className="error-text">Email field cannot be empty</p>}
                        <input required={true} id="email" onChange={checkForEmailError} type="email" name="username"/>
                        <label htmlFor="username">Create a Username</label>
                        {usernameMissingError && <p className="error-text">Username field cannot be empty</p>}
                        <input onChange={removeErrorClass} required={true} id = "username" type="text" name="username"/>
                        <label htmlFor="password">Create a Password</label>
                        {passwordMissingError && <p className="error-text">Password field cannot be empty</p>}
                        <input onChange={(event) => {
                            verifyPasswordsMatch()
                            removeErrorClass(event)}} required={true} type="password" name="password" id="password"/>
                        {passwordMatchError && <p className="error-text">Passwords do not match</p>}
                        <label htmlFor="password">Retype Your Password</label>
                        <input required={true} id="verifyPassword" type="password" name="password" onChange = {verifyPasswordsMatch}/>
                        <button onClick = {onSignup}>Sign Up</button>
                    </form>
                    <div className="navSignupOrBack">
                        <a onClick = {() => navigate("/")}>Back to Home</a>
                        <p>Already have an account? <a onClick = {directToLogin}>Login</a></p>
                    </div>
                </div>
            </div>
        </>
    )
}

export default Signup;