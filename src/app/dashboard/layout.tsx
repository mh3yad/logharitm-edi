import AdminNav from "./components/AdminNav";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <>
            <AdminNav />
            {children}
        </>
    );
}   