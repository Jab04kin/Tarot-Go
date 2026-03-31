import { Button, ButtonText } from "@/components/ui/button";

import { useI18n } from "../i18n/I18nContext";

type Props = {
  visible: boolean;
  onPress: () => void;
};

export function CardSpreadAddButton({ visible, onPress }: Props) {
  const { t } = useI18n();
  if (!visible) return null;
  return (
    <Button
      onPress={onPress}
      variant="outline"
      className="mb-3 self-center"
      accessibilityLabel={t.pickers.addCardA11y}
    >
      <ButtonText>{t.pickers.addCard}</ButtonText>
    </Button>
  );
}
