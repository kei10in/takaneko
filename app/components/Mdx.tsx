import { MDXContent } from "mdx/types";
import { Components } from "react-markdown";
import { components as markdownComponents } from "./MdComponents.tsx";

interface Props {
  components?: Components;
  Content: MDXContent;
}

export const Mdx = (props: Props) => {
  const { Content, components = markdownComponents } = props;

  return (
    <div className="leading-normal wrap-break-word">
      <Content components={components} />
    </div>
  );
};
