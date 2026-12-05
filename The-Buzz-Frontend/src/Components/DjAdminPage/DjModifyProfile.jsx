import {useEffect, useState} from "react";
import {useDjActions} from "../../Contexts/DjActionsContext.jsx";
import LoadingCircle from "../LoadingCircle.jsx";
import DjProfilePictureEditBox from "./DjProfilePictureEditBox.jsx";
import DjProfileInputBox from "./DjProfileInputBox.jsx";

function DjModifyProfile() {
    const { loadUserDjDetails } = useDjActions()
    const [isLoading, setIsLoading] = useState(true);
    const [receivedDjProfile, setReceivedDjProfile] = useState({});

    useEffect(() => {
        let loadDjProfile = setTimeout(() => {
            let result = loadUserDjDetails()
            result.then((result) => {
                if(result.success) {
                    setIsLoading(false);
                    setReceivedDjProfile(result.djProfile)
                    console.log(result.djProfile)
                }
            })
        }, 10000)

        return () => {
            clearTimeout(loadDjProfile);
        }
    }, [])

    const isReady = () => {
        if(isLoading) {
            return (<div className="action-widget center-children-vertical"><LoadingCircle /></div>);
        } else {
            return (<div className="action-widget">
                <div className="dj-profile-details">
                    <DjProfilePictureEditBox djId={receivedDjProfile.djId} id="dj-profile-picture" />
                    <DjProfileInputBox djId={receivedDjProfile.djId} labelName="DJ Name" defaultText={receivedDjProfile.djName} inputId="djProfileEditName" />
                    <DjProfileInputBox djId={receivedDjProfile.djId} labelName="Genre" defaultText={receivedDjProfile.genre} inputId="djProfileEditGenre" />
                </div>
            </div>);
        }
    }

    return (isReady())
}

export default DjModifyProfile;