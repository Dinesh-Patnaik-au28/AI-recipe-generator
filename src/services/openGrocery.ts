import { Linking } from "react-native";

export async function openGrocery(appUrl: string, webUrl: string) {
  const supported = await Linking.canOpenURL(appUrl);
  await Linking.openURL(supported ? appUrl : webUrl);
}
