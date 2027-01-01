import createNextIntlPlugin from "next-intl/plugin";
export default createNextIntlPlugin()({
  devIndicators: false,
  async redirects() {
    return [{ source: "/", destination: "/fa", permanent: false }];
  },
});
