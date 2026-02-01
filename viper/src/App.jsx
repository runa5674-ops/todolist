import { useState } from 'react'

function App() {
    const [todos, setTodos] = useState([])
    const [inputValue, setInputValue] = useState('')

    const addTodo = () => {
        if (inputValue.trim() !== '') {
            setTodos([...todos, { id: Date.now(), text: inputValue }])
            setInputValue('')
        }
    }

    const deleteTodo = (id) => {
        setTodos(todos.filter(todo => todo.id !== id))
    }

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            addTodo()
        }
    }

    return (
        <div className="card">
            <h1>Todo List</h1>
            <div className="input-container">
                <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="할 일을 입력하세요..."
                />
                <button className="add-btn" onClick={addTodo}>추가</button>
            </div>
            <ul>
                {todos.map(todo => (
                    <li key={todo.id}>
                        <span>{todo.text}</span>
                        <button className="delete-btn" onClick={() => deleteTodo(todo.id)}>
                            삭제
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    )
}

export default App
