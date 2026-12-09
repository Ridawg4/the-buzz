import {useEffect, useState} from "react";
import {useDjActions} from "../Contexts/DjActionsContext.jsx";
import LoadingCircle from "../Components/LoadingCircle.jsx";
import DjCreateProfile from "../Components/DjAdminPage/DjCreateProfile.jsx";
import Navbar from "../Components/Navigation/Navbar.jsx";
import {useUserAuth} from "../Contexts/UserContext.jsx";
import DjActionsList from "../Components/DjAdminPage/DjActionsList.jsx";
import DjActionsListItem from "../Components/DjAdminPage/DjActionsListItem.jsx";
import "../pages/css/djAdminPage.css"
import djTurntableIcon from "../assets/djTurntableIcon.svg";
import djProfileIcon from "../assets/djProfileIcon.svg";
import ShowListModal from "../Components/DjAdminPage/ShowListModal.jsx";
import DjModifyProfile from "../Components/DjAdminPage/DjModifyProfile.jsx";

function DjAdmin() {
    // const [loading, setLoading] = useState(true);
    const { loadingDjProfileStatus, djProfileExists } = useDjActions();
    const [isActionListHidden, setIsActionListHidden] = useState("");
    const [djPageModalSelected, setDjPageModalSelected] = useState("none");
    const { userId, isDj } = useUserAuth();

    const  setHiddenActionList = () => {
        if(isActionListHidden === "") {
            setIsActionListHidden("hidden");
        } else {
            setIsActionListHidden("");
        }
    }

    const selectDjActionModal = () => {
        if(djPageModalSelected === "none") {
            return (<div className="action-widget"></div>)
        }
        if(djPageModalSelected === "shows") {
            return (<ShowListModal />)
        }
        if(djPageModalSelected === "dj-profile") {
            return (<DjModifyProfile />)
        }
    }


    const isLoading = () => {
        if(!isDj) {
            return (<div className="centerdiv"><p>You are not authorized to access this page</p></div>)
        }
        if(loadingDjProfileStatus) {
            return (<div className="centerdiv"><LoadingCircle /></div>)
        } else {
            if(djProfileExists) {
                return (
                    <div className="actions-page">
                        <DjActionsList setIsHidden={setHiddenActionList} additionalClassName={isActionListHidden}>
                            <DjActionsListItem ident="shows" actionName="Shows" actionImg={djTurntableIcon}
                                               additionalClassName={isActionListHidden}
                                               setActiveModal={setDjPageModalSelected}
                                               selectedItem={djPageModalSelected}/>
                            <DjActionsListItem actionName="DJ Profile" actionImg={djProfileIcon}
                                               additionalClassName={isActionListHidden}
                                               setActiveModal={setDjPageModalSelected}
                                               ident="dj-profile" selectedItem={djPageModalSelected}/>
                        </DjActionsList>
                        {selectDjActionModal()}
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