import {daysOfWeek} from "../DaysOfWeek.js";
import React, {useRef, useState} from "react";
import uploadIcon from "../../assets/uploadIcon.svg"
import LoadingCircle from "../LoadingCircle.jsx";

function EditShow({show, setModifiedEditedShow, confirmDeleteShow, confirmDeleteEpisode, uploadEpisodeAudio, modifyShowVisibility}) {
    const editedShowRef = useRef(structuredClone(show));
    const audioUploadRef = useRef(null);
    const [audioIsUploading, setAudioIsUploading] = useState(false);
    const [isListingVisible, setIsListingVisible] = useState(show.isVisible);

    const verifyShowDeletion = () => {
        document.getElementById("Show-Deletion-Confirmation-Popup").style.display = "grid";
    }

    const verifyEpisodeDeletion = () => {
        document.getElementById("Episode-Deletion-Confirmation-Popup").style.display = "grid";
    }

    const closeShowPopup = () => {
        document.getElementById("Show-Deletion-Confirmation-Popup").style.display = "none";
    }

    const closeEpisodePopup = () => {
        document.getElementById("Episode-Deletion-Confirmation-Popup").style.display = "none";
    }

    const startUploadEpisodeAudio = async () => {
        let file = audioUploadRef.current.files[0]
        console.log(audioUploadRef.current.files[0])

        const formData = new FormData();
        formData.append("file", file);

        setAudioIsUploading(true)
        let result = await uploadEpisodeAudio(formData, show)

        if(result.success) {
            setAudioIsUploading(false)
        } else {
            setAudioIsUploading(false)
        }
    }

    const updateModifiedEditedShow = (event) => {
        switch (event.target.id) {
            case "showName":
                editedShowRef.current.title = event.target.value;
                break;
            case "showDesc":
                editedShowRef.current.description = event.target.value;
                break;
            case "showWeekDate":
                editedShowRef.current.showWeekDay = event.target.value;
                break;
            case "showStartTime":
                editedShowRef.current.startTime = event.target.value
                break;
            case "showEndTime":
                editedShowRef.current.endTime = event.target.value
                break;
        }

        setModifiedEditedShow(editedShowRef.current)
    }

    const flipShowVisibility = async () => {
        let result = await modifyShowVisibility(show, !isListingVisible);

        if(result.success) {
            setIsListingVisible(!isListingVisible);
        }
    }

    const isActivelyUploadingAudio = () => {
        if(audioIsUploading) {
            return (<LoadingCircle />)
        } else {
            return (<>
                <img src={uploadIcon} />
                <input type="file" id="upload-audio-div" onChange={startUploadEpisodeAudio} ref={audioUploadRef}/>
            </>)
        }
    }

        return(<div className="edit-show-actions-group">
            <div className="show-container">
            <label htmlFor="show-form-input">Show Details</label>
            <form>
                <div className="show-form-input">
                    <label htmlFor="showName">Show Name</label>
                    <input onInput={updateModifiedEditedShow} id="showName" type="text" placeholder="Show name" defaultValue={show.title}></input>
                </div>
                <div className="show-form-input">
                    <label htmlFor="showDesc">Show Description</label>
                    <textarea onInput={updateModifiedEditedShow} id="showDesc" placeholder="Show description" defaultValue={show.description}></textarea>
                </div>
                <div className="show-form-input">
                    <label htmlFor="showWeekDate">Show Weekday</label>
                    <select onChange={updateModifiedEditedShow} id="showWeekDate" name="showWeekDate" defaultValue={show.showWeekDay}>
                        {daysOfWeek.map((day, index) => (
                            <option key={day} value={index}>{day}</option>
                        ))}
                    </select>
                </div>
                <div className="show-form-input">
                    <label htmlFor="showStartTime">Show Start Time</label>
                    <input onInput={updateModifiedEditedShow} id="showStartTime" step={300} type="time" defaultValue={show.startTime}></input>
                </div>
                <div className="show-form-input">
                    <label htmlFor="showEndTime">Show End Time</label>
                    <input onInput={updateModifiedEditedShow} id="showEndTime" step={300} type="time" defaultValue={show.endTime}></input>
                </div>
        </form>
        </div>
            <div className="show-container">
                <label htmlFor="upload-audio-div">Episodes Options</label>
                <div className="show-form-audio-upload">
                    {isActivelyUploadingAudio()}
                </div>
            </div>
            <div className="show-container">
                <label htmlFor="options">Show Options</label>
                <div className="options">
                    <button onClick = {flipShowVisibility}>{(isListingVisible) ? "Hide show listing" : "Show show listing"}</button>
                    <button className="deleteAccountButton" onClick = {verifyShowDeletion}>Delete Show</button>
                    <button className="deleteAccountButton" onClick = {verifyEpisodeDeletion}>Delete Episode</button>

                </div>
            </div>
            <div className="deletion-Confirmation-Popup" id="Show-Deletion-Confirmation-Popup">
                <h4>Woah there!</h4>
                <p>This action will permanently delete your show and all settings related to your show</p>
                <div id="options">
                    <button onClick = {closeShowPopup}>Cancel</button>
                    <button onClick = {() => {
                        confirmDeleteShow(show)
                    }}>Delete Show</button>
                </div>
            </div>
            <div className="deletion-Confirmation-Popup" id="Episode-Deletion-Confirmation-Popup">
                <h4>Woah there!</h4>
                <p>This action will permanently delete your episode recording</p>
                <div id="options">
                    <button onClick = {closeEpisodePopup}>Cancel</button>
                    <button onClick = {async () => {
                        let result = await confirmDeleteEpisode(show)

                        if(result) {
                            closeEpisodePopup()
                        } else {
                            closeEpisodePopup()
                        }
                    }}>Delete Episode</button>
                </div>
            </div>
        </div>)
}

export default EditShow;