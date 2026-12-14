import React from "react";
import { Navigate } from "react-router-dom";
import Layouts from "./layouts";

export default [
  {
    path: "/",
    element: <Navigate to="/people" replace />,
  },
  {
    path: "/login",
    component: () => React.lazy(() => import("./view/login")),
  },
  {
    component: Layouts,
    children: [
      {
        path: "/people",
        component: () => React.lazy(() => import("./view/people")),
      },
      {
        path: "/seek",
        component: () => React.lazy(() => import("./view/seek")),
      },
      {
        path: "/seek/:threadId",
        component: () => React.lazy(() => import("./view/seek")),
      },
      {
        path: "/checkpoint",
        component: () => React.lazy(() => import("./view/checkpoint")),
      },
      {
        path: "/trace",
        component: () => React.lazy(() => import("./view/traces")),
      },
      {
        path: "/trace/:id",
        component: () => React.lazy(() => import("./view/trace")),
      },
      {
        path: "/knowledge",
        component: () => React.lazy(() => import("./view/knowledge")),
      },
    ],
  },
];
