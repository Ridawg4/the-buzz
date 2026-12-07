import {useDjActions} from "../../Contexts/DjActionsContext.jsx";
import {useModeration} from "../../Contexts/ModerationContext.jsx";
import {useEffect, useState} from "react";
import LoadingCircle from "../LoadingCircle.jsx";

function ModerationDjCreateProfile({closeModal, submitCreateRequest}) {
    const [owners, setOwners] = useState([])
    const [isLoading, setIsLoading] = useState(true)

    const submitRequest = async (event) => {
        event.preventDefault()

        let djName = document.getElementById('djName');
        let djGenre = document.getElementById('djGenre');
        let userId = document.getElementById('owner-Select-Box');
        let formData = new FormData();

        formData.append("djName", djName.value);
        formData.append("genre", djGenre.value);
        formData.append("userId", userId.value);

        console.log(formData);
        submitCreateRequest(formData);
    }

    useEffect(() => {
        let ownersInterval = setTimeout( () => {
            let result = fetch("http://localhost:8080/api/v1/user/can-own-dj-profiles", {
                method: "GET",
                credentials: "include"
            }).then(result => {
                if(result.ok) {
                    result.json().then(data => {
                        setOwners(data)
                        setIsLoading(false)
                    })
                } else {
                    setIsLoading(true)
                }
            })
        }, 10000)

        return () => {
            clearTimeout(ownersInterval)
        }
    }, [])

    const closeDjCreate = () => {
        closeModal()
    }

    const showOwnerSelectBox = () => {
        if(isLoading) {
            return (<>
                <div id="owner-div">
                    <label htmlFor="owner-div">Owner</label>
                    <LoadingCircle />
                </div>
            </>)
        } else {
            return (<div id="owner-div">
                <label htmlFor="owner-div">Owner</label>
                <select id="owner-Select-Box" >
                    {owners.map((user) => (
                        <option key={user.user_id} value={user.user_id}>{user.username}</option>
                    ))}
                </select>
            </div>)
        }
    }

    return (<form id="DjCreateProfile-form">
        <label htmlFor="djName">Enter DJ Name</label>
        <input id="djName" name="djName" type="text" placeholder="Enter A DJ Profile Name" />
        <label htmlFor="djGenre">Enter Genre</label>
        <input id="djGenre" name="djGenre" type="text" placeholder="Enter A Genre" />
        {showOwnerSelectBox()}
        <div className="options">
            <button onClick={closeDjCreate}>Cancel</button>
            <button onClick={submitRequest}>Create DJ Profile</button>
        </div>
    </form>)
}

export default ModerationDjCreateProfile;