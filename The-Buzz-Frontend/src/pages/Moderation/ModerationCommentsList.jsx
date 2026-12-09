import Navbar from "../../Components/Navigation/Navbar.jsx";
import {useModeration} from "../../Contexts/ModerationContext.jsx";
import {useEffect, useState} from "react";
import LoadingCircle from "../../Components/LoadingCircle.jsx";
import CommentPopup from "../../Components/Comments/CommentPopup.jsx";
import "../css/ModerationCommentsList.css"
import {useUserAuth} from "../../Contexts/UserContext.jsx";

function ModerationCommentsList() {
    const {getAllComments} = useModeration();
    const {isModerator} = useUserAuth()
    const [comments, setComments] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const getComments = async () => {
        let result = await getAllComments();

        if(result.success) {
            setComments(result.data)
            setIsLoading(false);
        } else {
            setIsLoading(true)
        }
    }

    useEffect(() => {
        getComments()
    }, [])

    const getContent = () => {
        if(!isModerator) {
            return (<><div className="centerdiv"><p>You are not authorized to access this resource</p></div></>);
        }
        if(isLoading) {
            return (<div className="centerdiv"><LoadingCircle /></div>)
        }
        return (
            <div className="comments-list">
                {comments.map((comment, index) => (
                    <CommentPopup commentId={comment.comment_id} key={comment.comment_id} showDeleteButton={true}
                                  reloadCommentList={getComments}/>
                ))}
            </div>
        )
    }

    return (<>
        <Navbar />
        {getContent()}
    </>)
}

export default ModerationCommentsList;