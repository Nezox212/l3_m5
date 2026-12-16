import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import "./App.css";

const getPosts = async () => {
    const res = await fetch("https://jsonplaceholder.typicode.com/posts");
    if (!res.ok) {
        throw new Error(`Ошибка загрузки постов: ${res.status}`);
    }
    return res.json();
};

const getPostsId = async (postId) => {
    const res = await fetch(`https://jsonplaceholder.typicode.com/posts/${postId}`);
    if (!res.ok) {
        throw new Error(`Ошибка загрузки поста #${postId}: ${res.status}`);
    }
    return res.json();
};

const PostsList = () => {
    const { data, isLoading, isError, isFetching, error } = useQuery({
        queryKey: ["posts"],
        queryFn: getPosts,
        staleTime: 1000 * 60 * 5,
        gcTime: 1000 * 60 * 10,
    });

    if (isLoading) return <p>Загрузка списка...</p>;
    if (isError) return <p>Ошибка: {error.message}</p>;
    if (!data || data.length === 0) return <p>Список постов пуст</p>;

    return (
        <div>
            {isFetching && <p>Фоновое обновление списка...</p>}
            <ul>
                {data.map((post) => (
                    <li key={post.id}>
                        {post.id} {post.title}
                    </li>
                ))}
            </ul>
        </div>
    );
};

const App = () => {
    const [postId, setPostId] = useState("");
    const [showPosts, setShowPosts] = useState(true);

    const {
        data: postData,
        isLoading: isLoadingById,
        isFetching: isFetchingById,
        isError: isErrorById,
        error: errorById,
    } = useQuery({
        queryKey: ["post", postId],
        queryFn: () => getPostsId(postId),
        enabled: !!postId,
        staleTime: 1000 * 15,
        gcTime: 1000 * 60,
    });

    return (
        <div>
            <h1>App</h1>
            <div className="inputZone">
                Введите айди элемента для поиска
                <input
                    placeholder="id:1-100"
                    className="inputId"
                    value={postId}
                    onChange={(e) => {
                        const val = e.target.value;
                        if (val === "" || (/^\d+$/.test(val) && Number(val) >= 1 && Number(val) <= 100)) {
                            setPostId(val);
                        }
                    }}
                />
                {isLoadingById && <p>Загрузка поста...</p>}
                {!isLoadingById && isFetchingById && <p>Обновление поста...</p>}
                {isErrorById && <p>Ошибка: {errorById.message}</p>}
                {!isLoadingById && !isErrorById && postId && !postData?.id && <p>Пост не найден</p>}
                {postData && postData.id && (
                    <ul>
                        <li>
                            {postData.id} {postData.title}
                        </li>
                    </ul>
                )}
            </div>

            <button onClick={() => setShowPosts((prev) => !prev)}>
                {showPosts ? "Скрыть список постов" : "Показать список постов"}
            </button>

            {showPosts && <PostsList />}
        </div>
    );
};

export default App;