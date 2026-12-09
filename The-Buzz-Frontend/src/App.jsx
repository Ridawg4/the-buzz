import {BrowserRouter, Routes, Route} from "react-router-dom";

import Home from "./pages/Home";
import DJs from "./pages/DJs";
import Shows from "./pages/Shows.jsx";
import Favorites from "./pages/Favorites.jsx";
import Schedule from "./pages/Schedule.jsx";

import "./App.css";

import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";

import {useState} from "react";

import {UserContextProvider} from "./Contexts/UserContext.jsx";

import Account from "./pages/Account.jsx";
import PermissionList from "./pages/Moderation/PermissionList.jsx";
import UserList from "./pages/Moderation/UserList.jsx";
import Admin from "./pages/Admin.jsx";
import ReportsList from "./pages/Moderation/ReportsList.jsx";

import {ModerationContextProvider} from "./Contexts/ModerationContext.jsx";
import {ContentContextProvider} from "./Contexts/ContentContext.jsx";
import {DjActionsContextProvider} from "./Contexts/DjActionsContext.jsx";

import DjAdmin from "./pages/DjAdmin.jsx";
import AudioPlayer from "./Components/AudioPlayer.jsx";

import {MessageContextProvider} from "./Contexts/MessageContext.jsx";

import ModerationShowList from "./pages/Moderation/ModerationShowList.jsx";
import ModerationDjList from "./pages/Moderation/ModerationDjList.jsx";
import ModerationCommentsList from "./pages/Moderation/ModerationCommentsList.jsx";
import ModerationUploadLiveStreamAudio from "./pages/Moderation/ModerationUploadLiveStreamAudio.jsx";

function App() {

    const [isError, setIsError] = useState(false);

    const [hasAlertedOfLogout, setHasAlertedOfLogout] = useState(false);

    // @TODO REWRITE AUTH VALIDATION OUTSIDE HERE TO USE SETINTERVAL

    const setErrorFalse = () => {
        setIsError(false);
    }

    const showLogoutError = () => {

        if (isError) {

            if (!hasAlertedOfLogout) {

                return (
                    <div className="alert critical" role="alert">
                        <p>You have been logged out!</p>
                    </div>
                )

            }

        }

    }

    return (
        <BrowserRouter>

            <MessageContextProvider>

                <UserContextProvider>

                    <div className="app">

                        {showLogoutError()}

                        {/* Page routes */}

                        <Routes>

                            {/* Home page */}
                            <Route path="/" element={
                                <ContentContextProvider>
                                    <Home />
                                    <AudioPlayer />
                                </ContentContextProvider>
                            } />

                            {/* DJs page */}
                            <Route path="/djs" element={
                                <ContentContextProvider>
                                    <DJs />
                                    <AudioPlayer />
                                </ContentContextProvider>
                            } />

                            {/* Shows page */}
                            <Route path="/shows" element={
                                <ContentContextProvider>
                                    <Shows />
                                    <AudioPlayer />
                                </ContentContextProvider>
                            } />
                            
                            {/* Favorites page */}
                            <Route path="/favorites" element={
                                <ContentContextProvider>
                                    <Favorites />
                                    <AudioPlayer />
                                </ContentContextProvider>
                            } />
                            
                            {/* Show Schedule page */}
                            <Route path="/schedule" element={
                                <ContentContextProvider>
                                    <Schedule />
                                    <AudioPlayer />
                                </ContentContextProvider>
                            } />

                            {/* Authentication pages */}
                            <Route path="/login" element={<Login />} />

                            <Route path="/signup" element={<Signup />} />

                            {/* Account page */}
                            <Route path="/account" element={<Account />} />

                            {/* Administration page */}
                            <Route path="/admin" element={
                                <ModerationContextProvider>
                                    <Admin />
                                </ModerationContextProvider>
                            } />

                            {/* DJ Administration page */}
                            <Route path="/admin/djs" element={
                                <DjActionsContextProvider>
                                    <DjAdmin />
                                </DjActionsContextProvider>
                            } />

                            {/* Permissions page */}
                            <Route path="/admin/permissions" element={
                                <ModerationContextProvider>
                                    <PermissionList />
                                </ModerationContextProvider>
                            } />

                            {/* User list page */}
                            <Route path="/admin/users" element={
                                <ModerationContextProvider>
                                    <UserList />
                                </ModerationContextProvider>
                            } />

                            {/* Reports page */}
                            <Route path="/admin/reports" element={
                                    <ModerationContextProvider>
                                        <ReportsList />
                                    </ModerationContextProvider>
                            } />

                            {/* Admin Shows page */}
                            <Route path="/admin/shows" element={
                                <ModerationContextProvider>
                                    <ModerationShowList />
                                </ModerationContextProvider>
                            } />

                            {/* Admin DJs page */}
                            <Route path="/admin/dj-edits" element={
                                <ModerationContextProvider>
                                    <ModerationDjList />
                                </ModerationContextProvider>
                            } />

                            {/* Admin comments page */}
                            <Route path="/admin/comments" element={
                                <ModerationContextProvider>
                                    <ModerationCommentsList />
                                </ModerationContextProvider>
                            } />

                            {/* Admin live stream page */}
                            <Route path="/admin/live-stream" element={
                                <ModerationContextProvider>
                                    <ModerationUploadLiveStreamAudio />
                                </ModerationContextProvider>
                            } />

                        </Routes>

                    </div>

                </UserContextProvider>

            </MessageContextProvider>

        </BrowserRouter>
    );
}

export default App;
