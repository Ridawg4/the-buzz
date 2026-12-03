import {useEffect, useState} from "react";
import {useDjActions} from "../Contexts/DjActionsContext.jsx";
import LoadingCircle from "../Components/LoadingCircle.jsx";
import DjCreateProfile from "../Components/DjAdminPage/DjCreateProfile.jsx";
import Navbar from "../Components/Navigation/Navbar.jsx";
import {useUserAuth} from "../Contexts/UserContext.jsx";
import DjActionsList from "../Components/DjAdminPage/DjActionsList.jsx";
import DjActionsListItem from "../Components/DjAdminPage/DjActionsListItem.jsx";

function DjAdmin() {
    // const [loading, setLoading] = useState(true);
    const { loadingDjProfileStatus, djProfileExists } = useDjActions();
    const { userId } = useUserAuth();


    const isLoading = () => {
        if(loadingDjProfileStatus) {
            return (<LoadingCircle />)
        } else {
            if(djProfileExists) {
                return (
                    <div className="actions-page">
                        <DjActionsList>
                            <DjActionsListItem actionName="Shows" />
                        </DjActionsList>
                    </div>)
            } else {
                return (<DjCreateProfile />)
            }
        }
    }

    return (
        <>
            <Navbar />
            {isLoading()}
        </>
    )
}

export default DjAdmin;