import { useEffect, useState } from "react";
import {
  createAdminRecord,
  deleteAdminRecord,
  getAdminCollection,
  updateAdminRecord,
} from "./adminApi.js";

export default function useAdminCollection(resource, { enabled = true } = {}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reset = () => {
    setItems([]);
    setLoading(true);
    setError("");
  };

  useEffect(() => {
    if (!enabled) return undefined;

    let active = true;
    getAdminCollection(resource)
      .then((records) => {
        if (active) setItems(records);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [enabled, resource]);

  const runMutation = async (operation) => {
    try {
      const result = await operation();
      setError("");
      return result;
    } catch (requestError) {
      setError(requestError.message);
      throw requestError;
    }
  };

  const create = (record) => runMutation(async () => {
    const created = await createAdminRecord(resource, record);
    setItems((current) => [created, ...current]);
    return created;
  });

  const update = (id, changes) => runMutation(async () => {
    const updated = await updateAdminRecord(resource, id, changes);
    setItems((current) => current.map((item) => item.id === id ? updated : item));
    return updated;
  });

  const remove = (id) => runMutation(async () => {
    await deleteAdminRecord(resource, id);
    setItems((current) => current.filter((item) => item.id !== id));
  });

  const replace = (record) => {
    setItems((current) => current.map((item) => item.id === record.id ? record : item));
  };

  return { items, loading, error, create, update, remove, replace, reset };
}
