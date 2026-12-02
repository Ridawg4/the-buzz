import {useDjActions} from "../../Contexts/DjActionsContext.jsx";

function DjCreateProfile() {
    const { submitCreateDjProfileRequest } = useDjActions()

    const submitRequest = async (event) => {
        event.preventDefault()
        let form = document.getElementById('DjCreateProfile-form');

        let djName = document.getElementById('djName');
        let djGenre = document.getElementById('djGenre');
        let formData = new FormData();

        formData.append("djName", djName.value);
        formData.append("genre", djGenre.value);

        console.log(formData);
        submitCreateDjProfileRequest(formData);
    }

    return (<form id="DjCreateProfile-form">
        <label htmlFor="djName"></label>
        <input id="djName" name="djName" type="text" placeholder="Enter A DJ Profile Name" />
        <label htmlFor="djGenre"></label>
        <input id="djGenre" name="djGenre" type="text" placeholder="Enter A Genre" />
        <button onClick={submitRequest}>Create DJ Profile</button>
    </form>)
}

export default DjCreateProfile;