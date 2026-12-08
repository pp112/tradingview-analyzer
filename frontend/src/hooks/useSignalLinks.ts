import { useEffect } from "react";
import { fetchSignalLinks } from "../api/signalLinks";
import { useSignalLinksStore } from "../store/useSignalLinksStore";

export function useSignalLinks() {
  const setPositionLinks = useSignalLinksStore((s) => s.setPositionLinks);
  const setOrderLinks = useSignalLinksStore((s) => s.setOrderLinks);

  useEffect(() => {
    fetchSignalLinks()
      .then(({ positions, orders }) => {
        setPositionLinks(positions);
        setOrderLinks(orders);
      })
      .catch((err) => {
        console.error("Не удалось загрузить привязки сигналов:", err);
      });
  }, [setPositionLinks, setOrderLinks]);
}
