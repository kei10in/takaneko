import { Link } from "react-router";

interface Props {
  className?: string | undefined;
  hashTag: string;
}

export const TwitterHashTag = (props: Props) => {
  const { className, hashTag } = props;

  const query = hashTag.endsWith("。") ? hashTag.slice(0, -1) : hashTag;

  return (
    <Link
      className={className}
      to={`https://x.com/search?q=${encodeURIComponent(query)}`}
      target="_blank"
      rel="noreferrer"
    >
      {hashTag}
    </Link>
  );
};
