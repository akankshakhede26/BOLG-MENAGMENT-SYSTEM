import { useEffect, useState } from "react";
import axios from "axios";
import config from "../config";
import { BLOG_CATEGORIES } from "./blogConstants";

const FALLBACK_CATEGORIES = BLOG_CATEGORIES.map((name) => ({
  name,
  slug: name.toLowerCase(),
  color: "",
}));

export const useCategories = () => {
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);

  useEffect(() => {
    let active = true;
    axios
      .get(`${config.BASE_URL}/api/categories`)
      .then((res) => {
        const list = res.data?.data?.categories ?? res.data?.categories;
        if (active && Array.isArray(list) && list.length > 0) {
          setCategories(list);
        }
      })
      .catch(() => {
        // Keep fallback categories if API is unavailable
      });

    return () => {
      active = false;
    };
  }, []);

  return categories;
};
