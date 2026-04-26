import { useContext } from "react";
import { AppContext } from "../context/AppContext";

export const useSearch = () => useContext(AppContext);