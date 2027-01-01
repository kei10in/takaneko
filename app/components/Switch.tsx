import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { clsx } from "clsx";

interface Props {
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  name?: string;
}

export const Switch: React.FC<Props> = (props: Props) => {
  const { checked, onChange, name } = props;

  return (
    <BaseSwitch.Root
      nativeButton
      render={(buttonProps) => <button {...buttonProps} type="button" />}
      className={clsx(
        "flex w-9.5 flex-none cursor-pointer overflow-hidden rounded-full p-0.5 transition-colors ease-in-out",
        "focus:outline-none focus-visible:outline focus-visible:outline-white",
        "bg-gray-200 data-checked:bg-nadeshiko-800",
        "text-left data-checked:text-right",
      )}
      checked={checked}
      onCheckedChange={onChange}
      name={name}
    >
      <BaseSwitch.Thumb
        aria-hidden="true"
        className={clsx(
          "pointer-events-none inline-block size-5 rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
          "translate-x-0 data-checked:translate-x-3.5",
        )}
      />
    </BaseSwitch.Root>
  );
};
