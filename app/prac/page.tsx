"use Client";
import { useState } from "react"

export default function HelloPage(){
    const[search,setSearch]=useState("")
    const handleSearch=async ()=>{
        try{
            const response = await fetch(`/api/prac?id=${search}`);      
        }
        catch(error){}
    }
    return(
        <div>
            <input type="text" value={search} onChange={(event)=>{setSearch(event?.target.value)}}/>
            <button onClick={handleSearch}>Search</button>
        </div>
    )
}